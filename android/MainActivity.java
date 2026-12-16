package in.akhil.os;
import android.app.*;
import android.content.*;
import android.net.Uri;
import android.os.Bundle;
import android.view.*;
import android.webkit.*;
import android.widget.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;

public class MainActivity extends Activity {
  static final String HOME="https://appassets.androidplatform.net/";
  WebView web;
  ValueCallback<Uri[]> picker;
  String pending;
  @Override public void onCreate(Bundle state){
    super.onCreate(state);
    FrameLayout frame=new FrameLayout(this);
    frame.setBackgroundColor(0xff090909);
    if(android.os.Build.VERSION.SDK_INT>=30){
      getWindow().setDecorFitsSystemWindows(false);
      frame.setOnApplyWindowInsetsListener((v,w)->{
        android.graphics.Insets i=w.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
        v.setPadding(i.left,i.top,i.right,i.bottom);
        return WindowInsets.CONSUMED;
      });
    }
    web=new WebView(this);
    frame.addView(web,-1,-1);
    setContentView(frame);
    web.setBackgroundColor(0xff090909);
    WebSettings settings=web.getSettings();
    settings.setJavaScriptEnabled(true);
    settings.setDomStorageEnabled(true);
    settings.setAllowFileAccess(false);
    settings.setAllowContentAccess(false);
    web.addJavascriptInterface(this,"Akhil");
    web.setWebViewClient(new WebViewClient(){
      public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return true;}
      public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){
        String path=r.getUrl().getPath();
        if(r.getUrl().toString().startsWith(HOME)&&path!=null&&!path.contains("..")){
          String file=path.equals("/")?"index.html":path.substring(1);
          String ext=file.substring(file.lastIndexOf('.')+1);
          String type=MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext);
          switch(ext){
            case "mjs":case "js": type="text/javascript";break;
            case "wasm":type="application/wasm";break;
            case "woff2":type="font/woff2";break;
            case "webmanifest":type="application/manifest+json";break;
          }
          try{
            return new WebResourceResponse(type==null?"application/octet-stream":type,null,getAssets().open(file));
          }catch(IOException ignored){}
        }
        return new WebResourceResponse("text/plain","UTF-8",404,"Missing",null,new ByteArrayInputStream(new byte[0]));
      }
    });
    web.setWebChromeClient(new WebChromeClient(){
      public boolean onShowFileChooser(WebView v,ValueCallback<Uri[]> result,FileChooserParams options){
        if(picker!=null)picker.onReceiveValue(null);
        picker=result;
        try{startActivityForResult(options.createIntent(),1);}
        catch(ActivityNotFoundException e){picker.onReceiveValue(null);picker=null;}
        return true;
      }
    });
    web.loadUrl(HOME);
  }
  @JavascriptInterface public void exportJournal(String json){
    runOnUiThread(()->{
      if(pending!=null)return;
      pending=json;
      Intent save=new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
        .setType("application/json").putExtra(Intent.EXTRA_TITLE,"Akhil-"+java.time.LocalDate.now()+".json");
      try{startActivityForResult(save,2);}catch(ActivityNotFoundException e){pending=null;notice("No file manager found");}
    });
  }
  void notice(String text){runOnUiThread(()->Toast.makeText(this,text,Toast.LENGTH_SHORT).show());}
  protected void onActivityResult(int code,int result,Intent data){
    super.onActivityResult(code,result,data);
    if(code==1&&picker!=null){
      picker.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result,data));picker=null;
    }
    if(code==2){
      String json=pending;pending=null;
      if(json!=null&&result==RESULT_OK&&data!=null&&data.getData()!=null)new Thread(()->{
        try(OutputStream out=getContentResolver().openOutputStream(data.getData(),"wt")){
          out.write(json.getBytes(StandardCharsets.UTF_8));
        }catch(Exception e){notice("Export failed");return;}
        notice("Journal saved");
      }).start();
    }
  }
  @Override public void onBackPressed(){
    web.evaluateJavascript("(()=>{let b=document.querySelector('[role=dialog] button[title=Close], [role=dialog] button[aria-label=Close]')||Array.from(document.querySelectorAll('[role=dialog] button')).find(x=>x.innerText==='Cancel')||document.querySelector('nav button[title=Dashboard]');if(!b||document.querySelector('.dailyFocus')&&!document.querySelector('[role=dialog]'))return false;b.click();return true})()",r->{if(!"true".equals(r))moveTaskToBack(true);});
  }
  protected void onPause(){web.onPause();super.onPause();}
  protected void onResume(){super.onResume();web.onResume();}
  protected void onDestroy(){web.destroy();super.onDestroy();}
}
