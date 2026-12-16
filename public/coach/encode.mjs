// Uncased WordPiece and attention-masked mean pooling for MiniLM.
export function encoder(ort, session, vocabulary) {
  const vocab = new Map(
    vocabulary
      .trim()
      .split(/\r?\n/)
      .map((w, i) => [w, i]),
  );
  function pieces(text) {
    const ids = [101];
    for (const word of text
      .toLowerCase()
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .match(/[a-z0-9]+|[^a-z0-9\s]/gu) || []) {
      let start = 0,
        parts = [];
      while (start < word.length) {
        let end = word.length;
        while (
          end > start &&
          !vocab.has((start ? "##" : "") + word.slice(start, end))
        )
          end--;
        if (end === start) {
          parts = [100];
          break;
        }
        parts.push(vocab.get((start ? "##" : "") + word.slice(start, end)));
        start = end;
      }
      ids.push(...parts);
      if (ids.length >= 62) break;
    }
    return [...ids.slice(0, 63), 102];
  }
  return async (text) => {
    const ids = pieces(text),
      n = ids.length;
    const tensor = (values) =>
      new ort.Tensor("int64", BigInt64Array.from(values, BigInt), [1, n]);
    const outputs = await session.run({
      input_ids: tensor(ids),
      attention_mask: tensor(ids.map(() => 1)),
      token_type_ids: tensor(ids.map(() => 0)),
    });
    const { data, dims } = outputs.last_hidden_state;
    const vec = new Float32Array(dims[2]);
    for (let i = 0; i < data.length; i++) vec[i % vec.length] += data[i];
    const norm = Math.hypot(...vec) || 1;
    return vec.map((x) => x / norm);
  };
}
