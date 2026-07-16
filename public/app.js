
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
let token=localStorage.getItem("sr_token")||"", user=null, lines=[], estimate=null, selectedLineIndex=-1, draftDrawings=[];

const SHAPES={"STRAIGHT":{"name":"Straight Bar","category":"Straight Bar","description":"Straight reinforcing bar. Enter finished length L.","image":"/bend-shapes/straight.svg","dims":["L"],"lengthTerms":{"L":1}},"1":{"name":"Type 1","category":"Standard Numbered Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/1.png","dims":["A","B","G","J"],"lengthTerms":{"A":1,"B":1,"G":1}},"2":{"name":"Type 2","category":"Standard Numbered Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/2.png","dims":["A","B","G"],"lengthTerms":{"A":1,"B":1,"G":1}},"3":{"name":"Type 3","category":"Standard Numbered Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/3.png","dims":["A","B","C","D","E","F","G","H","J","K","O"],"lengthTerms":{"A":1,"B":1,"C":1,"D":1,"E":1,"F":1,"G":1}},"4":{"name":"Type 4","category":"Standard Numbered Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/4.png","dims":["A","B","C","D","E","F","G","H","K","O"],"lengthTerms":{"A":1,"B":1,"C":1,"D":1,"E":1,"F":1,"G":1}},"5":{"name":"Type 5","category":"Standard Numbered Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/5.png","dims":["A","B","C","D","G","H","J","K","O"],"lengthTerms":{"A":1,"B":1,"C":1,"D":1,"G":1}},"6":{"name":"Type 6","category":"Standard Numbered Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/6.png","dims":["A","B","C","D","G","H","J","K","O"],"lengthTerms":{"A":1,"B":1,"C":1,"D":1,"G":1}},"7":{"name":"Type 7","category":"Standard Numbered Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/7.png","dims":["A","C","D","E","G","H","J","K","O"],"lengthTerms":{"A":1,"C":1,"D":1,"E":1,"G":1}},"8":{"name":"Type 8","category":"Standard Numbered Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/8.png","dims":["A","B","G"],"lengthTerms":{"A":1,"B":1,"G":1}},"9":{"name":"Type 9","category":"Standard Numbered Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/9.png","dims":["B","H","O","R"],"lengthTerms":{"B":1}},"10":{"name":"Type 10","category":"Standard Numbered Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/10.png","dims":["A","B","C","O","R"],"lengthTerms":{"A":1,"B":1,"C":1}},"11":{"name":"Type 11","category":"Standard Numbered Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/11.png","dims":["A","B","C","D","H","J","O","R"],"lengthTerms":{"A":1,"B":1,"C":1,"D":1}},"12":{"name":"Type 12","category":"Standard Numbered Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/12.png","dims":["A","B","C","D","H","J","K","O"],"lengthTerms":{"A":1,"B":1,"C":1,"D":1}},"13":{"name":"Type 13","category":"Standard Numbered Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/13.png","dims":["B","C","D","G","H","J","K","O","R"],"lengthTerms":{"B":1,"C":1,"D":1,"G":1}},"14":{"name":"Type 14","category":"Standard Numbered Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/14.png","dims":["A","B","C","D","E","H","K","O"],"lengthTerms":{"A":1,"B":1,"C":1,"D":1,"E":1}},"15":{"name":"Type 15","category":"Standard Numbered Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/15.png","dims":["A","B","C","D","E","F","G","H","J","K","O"],"lengthTerms":{"A":1,"B":1,"C":8,"D":4,"E":4,"F":1,"G":1}},"16":{"name":"Type 16","category":"Standard Numbered Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/16.png","dims":["A","B","C","D","H","K","O"],"lengthTerms":{"A":1,"B":1,"C":1,"D":1}},"17":{"name":"Type 17","category":"Standard Numbered Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/17.png","dims":["B","C","D"],"lengthTerms":{"B":1,"C":1,"D":1}},"18":{"name":"Type 18","category":"Standard Numbered Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/18.png","dims":["A","B","C","J"],"lengthTerms":{"A":1,"B":1,"C":1}},"19":{"name":"Type 19","category":"Standard Numbered Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/19.png","dims":["B","C","D","H","K","O"],"lengthTerms":{"B":1,"C":1,"D":1}},"20":{"name":"Type 20","category":"Standard Numbered Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/20.png","dims":["B","C","D"],"lengthTerms":{"B":1,"C":1,"D":1}},"21":{"name":"Type 21","category":"Standard Numbered Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/21.png","dims":["A","B","C","D","H","J","K"],"lengthTerms":{"A":1,"B":1,"C":1,"D":1}},"22":{"name":"Type 22","category":"Standard Numbered Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/22.png","dims":["A","B","C","D","E","F","G","H","J","K","O"],"lengthTerms":{"A":1,"B":1,"C":1,"D":1,"E":1,"F":1,"G":1}},"23":{"name":"Type 23","category":"Standard Numbered Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/23.png","dims":["A","B","C","D","E","F","G","H","K","O"],"lengthTerms":{"A":1,"B":1,"C":1,"D":1,"E":1,"F":1,"G":1}},"24":{"name":"Type 24","category":"Standard Numbered Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/24.png","dims":["A","B","G","J"],"lengthTerms":{"A":1,"B":1,"G":1}},"25":{"name":"Type 25","category":"Standard Numbered Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/25.png","dims":["B","C","D","E","F","H","K"],"lengthTerms":{"B":1,"C":1,"D":1,"E":1,"F":1}},"26":{"name":"Type 26","category":"Standard Numbered Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/26.png","dims":["B","C","D","E","F"],"lengthTerms":{"B":1,"C":1,"D":1,"E":1,"F":1}},"27":{"name":"Type 27","category":"Standard Numbered Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/27.png","dims":["A","B","C","D","G","H","J","K","O"],"lengthTerms":{"A":1,"B":1,"C":1,"D":1,"G":1}},"28":{"name":"Type 28","category":"Standard Numbered Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/28.png","dims":["A","B","C","D","G","H","J","K","O"],"lengthTerms":{"A":1,"B":1,"C":1,"D":1,"G":1}},"29":{"name":"Type 29","category":"Standard Numbered Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/29.png","dims":["B","C","D","H","K","O"],"lengthTerms":{"B":1,"C":1,"D":1}},"30":{"name":"Type 30","category":"Standard Numbered Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/30.png","dims":["B","C","G","H","J","K"],"lengthTerms":{"B":1,"C":1,"G":1}},"31":{"name":"Type 31","category":"Standard Numbered Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/31.png","dims":["B","C","D","H","K","O"],"lengthTerms":{"B":1,"C":1,"D":1}},"32":{"name":"Type 32","category":"Standard Numbered Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/32.png","dims":["A","B","C","H","J","K","O","R"],"lengthTerms":{"A":1,"B":1,"C":1}},"S1":{"name":"Type S1","category":"S-Series Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/S1.png","dims":["A","B","C","D","G","H"],"lengthTerms":{"A":1,"B":1,"C":1,"D":1,"G":1}},"S2":{"name":"Type S2","category":"S-Series Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/S2.png","dims":["A","B","C","D","G","H"],"lengthTerms":{"A":1,"B":1,"C":1,"D":1,"G":1}},"S3":{"name":"Type S3","category":"S-Series Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/S3.png","dims":["A","B","C","D","G","H"],"lengthTerms":{"A":1,"B":1,"C":1,"D":1,"G":1}},"S4":{"name":"Type S4","category":"S-Series Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/S4.png","dims":["A","B","C","D","G"],"lengthTerms":{"A":1,"B":1,"C":1,"D":1,"G":1}},"S5":{"name":"Type S5","category":"S-Series Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/S5.png","dims":["A","B","C","D","G"],"lengthTerms":{"A":1,"B":1,"C":1,"D":1,"G":1}},"S6":{"name":"Type S6","category":"S-Series Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/S6.png","dims":["A","B","C","D","G"],"lengthTerms":{"A":1,"B":1,"C":1,"D":1,"G":1}},"S7":{"name":"Type S7","category":"S-Series Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/S7.png","dims":["A","B","C","D","G","H","J"],"lengthTerms":{"A":1,"B":1,"C":1,"D":1,"G":1}},"S8":{"name":"Type S8","category":"S-Series Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/S8.png","dims":["A","B","C","D","G","H","J"],"lengthTerms":{"A":1,"B":1,"C":1,"D":1,"G":1}},"S9":{"name":"Type S9","category":"S-Series Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/S9.png","dims":["A","B","C","D","G","H","J"],"lengthTerms":{"A":1,"B":1,"C":1,"D":1,"G":1}},"S10":{"name":"Type S10","category":"S-Series Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/S10.png","dims":["B","C","D"],"lengthTerms":{"B":1,"C":1,"D":1}},"S11":{"name":"Type S11","category":"S-Series Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/S11.png","dims":["B","H","O"],"lengthTerms":{"B":1}},"S12":{"name":"Type S12","category":"S-Series Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/S12.png","dims":["A","B","G","H","K","O"],"lengthTerms":{"A":1,"B":1,"G":1}},"S13":{"name":"Type S13","category":"S-Series Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/S13.png","dims":["A","B","C","D","G","H","K"],"lengthTerms":{"A":1,"B":1,"C":1,"D":1,"G":1}},"S14":{"name":"Type S14","category":"S-Series Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/S14.png","dims":["A","B","C","D","E","F","G","J","O"],"lengthTerms":{"A":1,"B":1,"C":10,"D":5,"E":4,"F":1,"G":1}},"S15":{"name":"Type S15","category":"S-Series Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/S15.png","dims":["A","B","G"],"lengthTerms":{"A":1,"B":1,"G":1}},"T1":{"name":"Type T1","category":"T-Series Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/T1.png","dims":["A","B","C","D","E","G"],"lengthTerms":{"A":1,"B":1,"C":1,"D":1,"E":1,"G":1}},"T2":{"name":"Type T2","category":"T-Series Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/T2.png","dims":["A","B","C","D","E","G"],"lengthTerms":{"A":1,"B":1,"C":1,"D":1,"E":1,"G":1}},"T3":{"name":"Type T3","category":"T-Series Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/T3.png","dims":["C","G","O"],"lengthTerms":{"C":1,"G":1},"lengthFormula":"circle"},"T4":{"name":"Type T4","category":"T-Series Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/T4.png","dims":["A","B","C","D","E","F","G","H","K","O"],"lengthTerms":{"A":1,"B":1,"C":1,"D":1,"E":1,"F":1,"G":1}},"T5":{"name":"Type T5","category":"T-Series Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/T5.png","dims":["A","B","G","J"],"lengthTerms":{"A":1,"B":1,"G":1}},"T6":{"name":"Type T6","category":"T-Series Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/T6.png","dims":["A","B","C","D","E","G","J"],"lengthTerms":{"A":1,"B":1,"C":1,"D":1,"E":1,"G":1}},"T7":{"name":"Type T7","category":"T-Series Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/T7.png","dims":["A","B","C","D","E","G","H","K"],"lengthTerms":{"A":1,"B":1,"C":1,"D":1,"E":1,"G":1}},"T8":{"name":"Type T8","category":"T-Series Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/T8.png","dims":["A","B","C","D","E","G","H","J","K"],"lengthTerms":{"A":1,"B":1,"C":1,"D":1,"E":1,"G":1}},"T9":{"name":"Type T9","category":"T-Series Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/T9.png","dims":["A","B","G"],"lengthTerms":{"A":1,"B":1,"G":1}},"T10":{"name":"Type T10","category":"T-Series Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/T10.png","dims":["A","B","C","D","E","G"],"lengthTerms":{"A":1,"B":1,"C":1,"D":1,"E":1,"G":1}},"T11":{"name":"Type T11","category":"T-Series Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/T11.png","dims":["A","B","C","D","E","F","G","H","K"],"lengthTerms":{"A":1,"B":1,"C":1,"D":1,"E":1,"F":1,"G":1}},"T12":{"name":"Type T12","category":"T-Series Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/T12.png","dims":["A","B","G"],"lengthTerms":{"A":1,"B":1,"G":1}},"T13":{"name":"Type T13","category":"T-Series Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/T13.png","dims":["A","B","C","D","G","H","K"],"lengthTerms":{"A":1,"B":1,"C":1,"D":1,"G":1}},"T14":{"name":"Type T14","category":"T-Series Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/T14.png","dims":["A","B","C","D","E","G","H","J","K"],"lengthTerms":{"A":1,"B":1,"C":1,"D":1,"E":1,"G":1}},"T15":{"name":"Type T15","category":"T-Series Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/T15.png","dims":["A","B","C","D","E","G","H","J","K","O"],"lengthTerms":{"A":1,"B":1,"C":1,"D":1,"E":1,"G":1}},"T16":{"name":"Type T16","category":"T-Series Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/T16.png","dims":["A","B","C","D","E","F","G","H","J","K","O"],"lengthTerms":{"A":1,"B":1,"C":1,"D":1,"E":1,"F":1,"G":1}},"T17":{"name":"Type T17","category":"T-Series Bend","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/T17.png","dims":["A","B","G"],"lengthTerms":{"A":1,"B":1,"G":1}},"X":{"name":"Type X","category":"Spiral","description":"Standard bar bend using the supplied pre-cropped shape image. Enter only the dimension letters shown on the diagram.","image":"/bend-shapes/X.png","dims":["F","H","O"],"lengthTerms":{"F":1},"lengthFormula":"spiral"}}
const weights={3:.376,4:.668,5:1.043,6:1.502,7:2.044,8:2.67,9:3.4,10:4.303,11:5.313,14:7.65,18:13.6};
function money(n){return new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(n||0)}
function escapeHtml(value){
  return String(value??"")
    .replace(/&/g,"&amp;")
    .replace(/</g,"&lt;")
    .replace(/>/g,"&gt;")
    .replace(/"/g,"&quot;")
    .replace(/'/g,"&#039;");
}
function formatFileSize(bytes){
  const size=Number(bytes)||0;
  if(size<1024)return `${size} B`;
  if(size<1024*1024)return `${(size/1024).toFixed(1)} KB`;
  return `${(size/(1024*1024)).toFixed(1)} MB`;
}

function splitFeetInches(totalInches){
  const quarterUnits=Math.max(0,Math.round((Number(totalInches)||0)*4));
  const feet=Math.floor(quarterUnits/48);
  const remainder=quarterUnits-feet*48;
  const inches=Math.floor(remainder/4);
  const quarters=remainder%4;
  return {feet,inches,quarters};
}
function formatFeetInches(totalInches){
  const p=splitFeetInches(totalInches);
  const fraction=[""," 1/4"," 1/2"," 3/4"][p.quarters];
  return `${p.feet}'-${p.inches}${fraction}"`;
}
function formatShopDimension(totalInches){
  const p=splitFeetInches(totalInches);
  if(!p.quarters)return `${p.feet}-${p.inches}`;
  return `${p.feet}-${String(p.inches).padStart(2,"0")}${p.quarters}`;
}
function parseShopDimension(value){
  let raw=String(value??"").trim().replace(/\s+/g,"");
  if(!raw)return 0;

  // Also accept conventional feet/inches characters and decimals.
  raw=raw.replace(/[’']/g,"-").replace(/[”"]/g,"");
  if(raw.includes("/")){
    const match=raw.match(/^(\d+)-(\d+)(?:\+)?(\d+)\/(\d+)$/);
    if(match){
      return Number(match[1])*12+Number(match[2])+Number(match[3])/Number(match[4]);
    }
  }

  if(!raw.includes("-")){
    const feet=Number(raw);
    return Number.isFinite(feet)?Math.max(0,feet*12):0;
  }

  const firstDash=raw.indexOf("-");
  const feet=Math.max(0,Number(raw.slice(0,firstDash))||0);
  const inchCode=raw.slice(firstDash+1).replace(/[^0-9.]/g,"");
  if(!inchCode)return feet*12;

  if(inchCode.includes(".")){
    return feet*12+Math.max(0,Number(inchCode)||0);
  }

  let inches=0;
  let quarters=0;

  // Three or more digits use the final digit as the quarter code:
  // 031 = 3 1/4", 032 = 3 1/2", 033 = 3 3/4", 034 = 4".
  if(inchCode.length>=3){
    const possibleQuarter=Number(inchCode.slice(-1));
    if(possibleQuarter>=0&&possibleQuarter<=4){
      inches=Number(inchCode.slice(0,-1))||0;
      quarters=possibleQuarter;
    }else{
      inches=Number(inchCode)||0;
    }
  }else{
    inches=Number(inchCode)||0;
  }

  return Math.max(0,feet*12+inches+quarters*.25);
}
function expireLocalSession(message="Your session has expired. Please sign in again."){
  localStorage.removeItem("sr_token");
  token="";
  user=null;
  $("#accountsTab").classList.add("hidden");
  $("#approvalsTab").classList.add("hidden");
  $("#adminTab").classList.add("hidden");
  $("#accountsView").classList.add("hidden");
  $("#approvalsView").classList.add("hidden");
  $("#adminView").classList.add("hidden");
  showAuth();
  $("#authMsg").textContent=message;
}
async function api(path,opt={}){
  const res=await fetch("/api"+path,{
    ...opt,
    headers:{
      "Content-Type":"application/json",
      ...(token?{Authorization:`Bearer ${token}`}:{})
    }
  });

  let data={};
  try{
    data=await res.json();
  }catch{
    data={error:"The server returned an invalid response."};
  }

  if(res.status===401&&data.code==="SESSION_EXPIRED"){
    expireLocalSession(data.error);
    throw new Error(data.error);
  }
  if(!res.ok)throw new Error(data.error||"Request failed");
  return data;
}
function resetNewQuoteForm(){
  const projectName=$("#projectName");
  const requestedDate=$("#requestedDate");
  const jobAddress=$("#jobAddress");
  const notes=$("#notes");

  if(projectName)projectName.value="";
  if(requestedDate)requestedDate.value="";
  if(jobAddress)jobAddress.value="";
  if(notes)notes.value="";
  if($("#projectHeading"))$("#projectHeading").textContent="New Rebar Quote";
  if($("#quoteMsg"))$("#quoteMsg").textContent="";

  lines=[];
  selectedLineIndex=-1;
  draftDrawings=[];
  if($("#drawingFiles"))$("#drawingFiles").value="";
  if($("#takeoffRequested"))$("#takeoffRequested").checked=false;
  if($("#drawingUploadStatus"))$("#drawingUploadStatus").textContent="";
  if($("#lines")){
    addLine();
    selectedLineIndex=-1;
    $$(".line-card").forEach(row=>row.classList.remove("selected-line"));
  }
  renderDraftDrawings();
  updateSelectedShapePreview(-1);
}

function showAuth(){ $("#authView").classList.remove("hidden");$("#appView").classList.add("hidden");$("#sidebar").classList.add("hidden");$("#userArea").innerHTML=""; }
function showApp(){
  $("#authView").classList.add("hidden");
  $("#appView").classList.remove("hidden");
  $("#sidebar").classList.remove("hidden");
  $("#userArea").innerHTML=`<span>${user.company}</span> <button id="logout">Sign out</button>`;
  $("#logout").onclick=()=>{
    localStorage.removeItem("sr_token");
    token="";
    user=null;
    resetNewQuoteForm();
    $("#accountsTab").classList.add("hidden");
    $("#approvalsTab").classList.add("hidden");
    $("#adminTab").classList.add("hidden");
    $("#accountsView").classList.add("hidden");
    $("#approvalsView").classList.add("hidden");
    $("#adminView").classList.add("hidden");
    showAuth();
  };

  const isAdmin=user&&user.role==="admin";
  $("#accountsTab").classList.toggle("hidden",!isAdmin);
  $("#approvalsTab").classList.toggle("hidden",!isAdmin);
  $("#adminTab").classList.toggle("hidden",!isAdmin);

  if(!isAdmin){
    $("#accountsView").classList.add("hidden");
    $("#approvalsView").classList.add("hidden");
    $("#adminView").classList.add("hidden");
    const activeAdminButton=$('[data-view="accounts"].active, [data-view="approvals"].active, [data-view="admin"].active');
    if(activeAdminButton){
      activeAdminButton.classList.remove("active");
      $('[data-view="quote"]').classList.add("active");
      $("#quoteView").classList.remove("hidden");
    }
  }

  if(!lines.length)addLine();
  else calculate();
  loadDraftDrawings().catch(error=>{
    if($("#drawingUploadStatus"))$("#drawingUploadStatus").textContent=error.message;
  });
}
$$("[data-auth]").forEach(b=>b.onclick=()=>{$$("[data-auth]").forEach(x=>x.classList.remove("active"));b.classList.add("active");$("#loginForm").classList.toggle("hidden",b.dataset.auth!=="login");$("#registerForm").classList.toggle("hidden",b.dataset.auth!=="register")});
$("#loginForm").onsubmit=async e=>{e.preventDefault();try{const o=Object.fromEntries(new FormData(e.target));const r=await api("/login",{method:"POST",body:JSON.stringify(o)});token=r.token;user=r.user;localStorage.setItem("sr_token",token);showApp()}catch(x){$("#authMsg").textContent=x.message}};
$("#registerForm").onsubmit=async e=>{
  e.preventDefault();
  try{
    const o=Object.fromEntries(new FormData(e.target));
    const result=await api("/register",{method:"POST",body:JSON.stringify(o)});
    e.target.reset();
    $$("[data-auth]")[0].click();
    $("#authMsg").textContent=result.message||"Account submitted for administrator approval. You can sign in after approval.";
  }catch(error){
    $("#authMsg").textContent=error.message;
  }
};
$$("[data-view]").forEach(button=>button.onclick=()=>{
  const requestedView=button.dataset.view;
  const adminOnly=["accounts","approvals","admin"].includes(requestedView);

  if(adminOnly&&(!user||user.role!=="admin")){
    $("#accountsTab").classList.add("hidden");
    $("#approvalsTab").classList.add("hidden");
    $("#adminTab").classList.add("hidden");
    $("#accountsView").classList.add("hidden");
    $("#approvalsView").classList.add("hidden");
    $("#adminView").classList.add("hidden");
    return;
  }

  $$("[data-view]").forEach(item=>item.classList.remove("active"));
  button.classList.add("active");

  ["quote","history","accounts","approvals","admin"].forEach(view=>{
    $(`#${view}View`).classList.toggle("hidden",view!==requestedView);
  });

  if(requestedView==="history")loadQuotes();
  if(requestedView==="accounts")loadAccounts();
  if(requestedView==="approvals")loadQuoteApprovals();
  if(requestedView==="admin")loadAdmin();
});

function blankLine(){return{id:crypto.randomUUID(),mark:"",barSize:5,grade:60,coating:"Black",shape:"STRAIGHT",dims:{L:0},quantity:1,cutLengthIn:0}}
function addLine(){
  lines.push(blankLine());
  selectedLineIndex=lines.length-1;
  renderLines();
  calculate();
}
$("#addLine").onclick=addLine;

function estimateShapeLengthIn(line){
  const shape=SHAPES[line.shape]||SHAPES.STRAIGHT;
  const dims=line.dims||{};
  const value=letter=>Math.max(0,Number(dims[letter])||0);

  if(shape.lengthFormula==="circle"){
    // T3: use entered circumference C when supplied; otherwise calculate it
    // from overall diameter O. Add lap G.
    const circumference=value("C")||Math.PI*value("O");
    return circumference+value("G");
  }

  if(shape.lengthFormula==="spiral"){
    // X: approximate helix length from overall axial length H, coil
    // diameter O and pitch F.
    const pitch=value("F");
    const axialLength=value("H");
    const diameter=value("O");
    if(!pitch||!axialLength||!diameter)return 0;
    const turns=axialLength/pitch;
    return turns*Math.sqrt(Math.pow(Math.PI*diameter,2)+Math.pow(pitch,2));
  }

  return Object.entries(shape.lengthTerms||{}).reduce(
    (sum,[letter,multiplier])=>sum+value(letter)*Number(multiplier||1),0
  );
}

function syncEstimatedCutLength(line,index){
  line.cutLengthIn=estimateShapeLengthIn(line);
  const card=document.querySelectorAll(".line-card")[index];
  if(!card)return;
  const cut=card.querySelector("[data-cut-code]");
  if(cut)cut.value=formatShopDimension(line.cutLengthIn);
}
function assignAutomaticBarMarks(){
  const counters={};
  lines.forEach(line=>{
    if(line.shape==="STRAIGHT"){
      line.mark="";
      return;
    }
    const size=String(line.barSize||"").replace(/\D/g,"")||"0";
    counters[size]=(counters[size]||0)+1;
    line.mark=`${size}${String(counters[size]).padStart(2,"0")}`;
  });
}

function updateSelectedShapePreview(index){
  const panel=$("#selectedShapePreview");
  const line=lines[index];
  if(!panel||!line){
    if(panel)panel.classList.add("hidden");
    return;
  }

  const shape=SHAPES[line.shape]||SHAPES.STRAIGHT;
  const mark=line.shape==="STRAIGHT"?"—":(line.mark||"—");
  $("#selectedShapeName").textContent=shape.name;
  $("#selectedShapeMark").textContent=mark;
  $("#selectedShapeImage").src=shape.image;
  $("#selectedShapeImage").alt=`${shape.name} rebar diagram`;
  $("#selectedShapeSize").textContent=`#${line.barSize}`;
  $("#selectedShapeGrade").textContent=line.grade||"60";
  $("#selectedShapeCoating").textContent=line.coating||"Black";
  $("#selectedShapeCut").textContent=formatFeetInches(estimateShapeLengthIn(line));

  const dimensions=shape.dims.map(letter=>{
    const value=formatShopDimension((line.dims||{})[letter]||0);
    return `<span><b>${letter}</b><em>${value}</em></span>`;
  }).join("");
  $("#selectedShapeDimensions").innerHTML=dimensions||"<small>No dimensions required</small>";
  panel.classList.remove("hidden");
}

function selectBarLine(index){
  if(index<0||index>=lines.length){
    selectedLineIndex=-1;
    updateSelectedShapePreview(-1);
    return;
  }
  selectedLineIndex=index;
  $$(".line-card").forEach((row,rowIndex)=>{
    row.classList.toggle("selected-line",rowIndex===index);
  });
  updateSelectedShapePreview(index);
}

function renderLines(){
  assignAutomaticBarMarks();
  $("#itemCount").textContent=`${lines.length} item${lines.length===1?"":"s"}`;
  $("#lines").innerHTML=lines.map((l,i)=>{
    const s=SHAPES[l.shape]||SHAPES.STRAIGHT;
    l.dims=l.dims||{};
    l.cutLengthIn=estimateShapeLengthIn(l);

    const visibleDims=s.dims.map(d=>{
      const reference=!Object.prototype.hasOwnProperty.call(s.lengthTerms||{},d)&&d!=="C"&&d!=="G";
      return `<label class="dimension-group compact-dimension ${reference?"reference-dimension":""}">
        <span class="dimension-name">${d}${reference?'<small>Ref.</small>':""}</span>
        <input type="text" inputmode="decimal" autocomplete="off"
          data-i="${i}" data-dim-code="${d}"
          value="${formatShopDimension(l.dims[d]||0)}"
          placeholder="1-031"
          title="Shop format: 1-2 = 1 ft 2 in; 1-031 = 1 ft 3 1/4 in">
      </label>`;
    }).join("");

    return `<div class="line-card poster-line compact-line">
      <label>Qty<input type="number" min="1" step="1" data-i="${i}" data-key="quantity" value="${l.quantity}"></label>
      <label>Mark<input class="auto-mark" value="${l.mark||""}" readonly
        placeholder="${l.shape==="STRAIGHT"?"—":""}"
        title="${l.shape==="STRAIGHT"?"Straight bars do not require a mark.":"Automatically numbered by bar size and bar-list order."}"></label>
      <label>Size<input type="text" inputmode="numeric" autocomplete="off"
        list="barSizeOptions" data-i="${i}" data-size-input
        value="#${l.barSize}" title="Type a bar size such as 5 for #5"></label>
      <label>Grade<input type="text" autocomplete="off" list="gradeOptions"
        data-i="${i}" data-choice-input data-choice-key="grade"
        value="${l.grade||"60"}" title="Type 60, 80, or A706 and press Tab"></label>
      <label>Coating<input type="text" autocomplete="off" list="coatingOptions"
        data-i="${i}" data-choice-input data-choice-key="coating"
        value="${l.coating||"Black"}" title="Type Black or Epoxy and press Tab"></label>
      <label class="shape-field">Shape
        <button type="button" class="shape-picker-trigger" data-shape-trigger="${i}"
          aria-haspopup="dialog" aria-expanded="false">
          <span>${s.name}</span><b>▾</b>
        </button>
        <div class="shape-picker-menu hidden" data-shape-menu="${i}" role="dialog" aria-label="Search and select shape">
          <div class="shape-picker-search-wrap">
            <input type="search" class="shape-picker-search" data-shape-search="${i}"
              placeholder="Type shape number or name..." autocomplete="off" spellcheck="false">
          </div>
          <div class="shape-picker-options" data-shape-options="${i}" role="listbox">
            ${Object.entries(SHAPES).map(([k,v])=>`
              <button type="button" role="option" tabindex="-1"
                class="shape-picker-option ${l.shape===k?"selected":""}"
                data-shape-option="${k}" data-shape-index="${i}"
                data-shape-search-text="${`${k} ${v.name} ${v.category||""}`.toLowerCase()}">
                <span class="shape-option-code">${k==="STRAIGHT"?"—":k}</span>
                <span>${v.name}</span>
              </button>`).join("")}
          </div>
          <div class="shape-picker-empty hidden" data-shape-empty="${i}">No matching shapes</div>
        </div>
      </label>
      <div class="shape-preview poster-preview"><img src="${s.image}" alt="${s.name} diagram"></div>
      <div class="dims-wrap">
        <div class="dims">${visibleDims}</div>
      </div>
      <div class="cut-length-input compact-cut">
        <span>Est. Cut</span>
        <input type="text" data-cut-code value="${formatShopDimension(l.cutLengthIn)}" readonly>
        <div class="line-calculation">
          <small data-line-total-length="${i}">Total: 0'-0"</small>
          <small data-line-unit-weight="${i}">Each: 0.00 lb</small>
          <b data-line-total-weight="${i}">0.00 lb total</b>
        </div>
      </div>
      <button class="remove" data-remove="${i}" title="Remove bar">×</button>
    </div>`;
  }).join("");

  $$("[data-key]").forEach(el=>el.oninput=()=>{
    const i=+el.dataset.i;
    const l=lines[i];
    l[el.dataset.key]=el.value;
    if(el.dataset.key==="barSize"){
      renderLines();
      calculate();
      return;
    }
    calculate();
  });

  function visibleShapeOptions(menu){
    return [...menu.querySelectorAll(".shape-picker-option")]
      .filter(option=>!option.classList.contains("search-hidden"));
  }

  function positionShapeMenu(index){
    const menu=$(`[data-shape-menu="${index}"]`);
    const trigger=$(`[data-shape-trigger="${index}"]`);
    if(!menu||!trigger||menu.classList.contains("hidden"))return;

    const rect=trigger.getBoundingClientRect();
    const viewportWidth=window.innerWidth;
    const viewportHeight=window.innerHeight;
    const gap=5;
    const menuWidth=Math.min(Math.max(310,rect.width),viewportWidth-16);
    const left=Math.min(Math.max(8,rect.left),Math.max(8,viewportWidth-menuWidth-8));
    const below=viewportHeight-rect.bottom-gap;
    const above=rect.top-gap;
    const openBelow=below>=250||below>=above;
    const available=Math.max(170,(openBelow?below:above)-8);
    const maxHeight=Math.min(430,available);

    menu.style.width=`${menuWidth}px`;
    menu.style.left=`${left}px`;
    menu.style.maxHeight=`${maxHeight}px`;
    menu.style.right="auto";

    if(openBelow){
      menu.style.top=`${rect.bottom+gap}px`;
      menu.style.bottom="auto";
    }else{
      menu.style.top="auto";
      menu.style.bottom=`${viewportHeight-rect.top+gap}px`;
    }
  }

  function resetShapeSearch(index){
    const menu=$(`[data-shape-menu="${index}"]`);
    const search=$(`[data-shape-search="${index}"]`);
    const optionsBox=$(`[data-shape-options="${index}"]`);
    const empty=$(`[data-shape-empty="${index}"]`);
    if(search)search.value="";
    if(menu){
      menu.querySelectorAll(".shape-picker-option").forEach(option=>{
        option.classList.remove("search-hidden");
      });
    }
    if(optionsBox)optionsBox.scrollTop=0;
    if(empty)empty.classList.add("hidden");
  }

  function filterShapeOptions(index,query){
    const menu=$(`[data-shape-menu="${index}"]`);
    const optionsBox=$(`[data-shape-options="${index}"]`);
    const empty=$(`[data-shape-empty="${index}"]`);
    if(!menu)return [];
    const terms=String(query||"").trim().toLowerCase().split(/\s+/).filter(Boolean);
    menu.querySelectorAll(".shape-picker-option").forEach(option=>{
      const haystack=option.dataset.shapeSearchText||"";
      const matches=terms.every(term=>haystack.includes(term));
      option.classList.toggle("search-hidden",!matches);
    });
    const visible=visibleShapeOptions(menu);
    if(optionsBox)optionsBox.scrollTop=0;
    if(empty)empty.classList.toggle("hidden",visible.length>0);
    return visible;
  }

  function closeAllShapeMenus(exceptIndex=null){
    $$("[data-shape-menu]").forEach(menu=>{
      if(exceptIndex===null||Number(menu.dataset.shapeMenu)!==Number(exceptIndex)){
        menu.classList.add("hidden");
        menu.style.top="";
        menu.style.bottom="";
        menu.style.left="";
        menu.style.width="";
        menu.style.maxHeight="";
        const trigger=$(`[data-shape-trigger="${menu.dataset.shapeMenu}"]`);
        if(trigger)trigger.setAttribute("aria-expanded","false");
      }
    });
  }

  function focusAfterShape(index,backward=false){
    const row=$(`[data-shape-trigger="${index}"]`)?.closest(".line-card");
    if(!row)return;
    const stops=rowTabStops(row);
    const trigger=$(`[data-shape-trigger="${index}"]`);
    const position=stops.indexOf(trigger);
    const target=stops[position+(backward?-1:1)];
    if(target){
      target.focus();
      if(target.matches('[data-key="quantity"]')&&typeof target.select==="function")target.select();
    }
  }

  function openShapeMenu(index,initialQuery=""){
    closeAllShapeMenus(index);
    const menu=$(`[data-shape-menu="${index}"]`);
    const trigger=$(`[data-shape-trigger="${index}"]`);
    const search=$(`[data-shape-search="${index}"]`);
    if(!menu||!trigger||!search)return;

    menu.classList.remove("hidden");
    trigger.setAttribute("aria-expanded","true");
    resetShapeSearch(index);
    positionShapeMenu(index);

    if(initialQuery){
      search.value=initialQuery;
      filterShapeOptions(index,initialQuery);
    }

    requestAnimationFrame(()=>{
      search.focus();
      search.setSelectionRange(search.value.length,search.value.length);
    });
  }

  function bestShapeOption(index,query){
    const menu=$(`[data-shape-menu="${index}"]`);
    if(!menu)return null;
    const visible=visibleShapeOptions(menu);
    if(!visible.length)return null;

    const normalized=String(query||"").trim().toLowerCase();
    if(!normalized)return visible[0];

    const exactCode=visible.find(option=>
      String(option.dataset.shapeOption||"").toLowerCase()===normalized
    );
    if(exactCode)return exactCode;

    const exactName=visible.find(option=>{
      const name=option.querySelector("span:last-child")?.textContent?.trim().toLowerCase()||"";
      return name===normalized||name===`type ${normalized}`;
    });
    if(exactName)return exactName;

    const codeStarts=visible.find(option=>
      String(option.dataset.shapeOption||"").toLowerCase().startsWith(normalized)
    );
    if(codeStarts)return codeStarts;

    const nameStarts=visible.find(option=>{
      const name=option.querySelector("span:last-child")?.textContent?.trim().toLowerCase()||"";
      return name.startsWith(normalized)||name.startsWith(`type ${normalized}`);
    });
    return nameStarts||visible[0];
  }

  function chooseShape(index,shapeCode,focusMode="trigger"){
    selectedLineIndex=index;
    const line=lines[index];
    if(!line||!SHAPES[shapeCode])return;
    line.shape=shapeCode;
    line.dims={};
    SHAPES[shapeCode].dims.forEach(d=>line.dims[d]=0);
    line.cutLengthIn=0;
    closeAllShapeMenus();
    renderLines();
    calculate();

    requestAnimationFrame(()=>{
      if(focusMode==="next"){
        focusAfterShape(index,false);
      }else if(focusMode==="previous"){
        focusAfterShape(index,true);
      }else{
        const trigger=$(`[data-shape-trigger="${index}"]`);
        if(trigger)trigger.focus();
      }
    });
  }

  $$("[data-shape-trigger]").forEach(trigger=>{
    trigger.onclick=()=>{
      const index=Number(trigger.dataset.shapeTrigger);
      const menu=$(`[data-shape-menu="${index}"]`);
      if(menu.classList.contains("hidden"))openShapeMenu(index);
      else closeAllShapeMenus();
    };
    trigger.onkeydown=event=>{
      const index=Number(trigger.dataset.shapeTrigger);
      if(["ArrowDown","Enter"," "].includes(event.key)){
        event.preventDefault();
        openShapeMenu(index);
      }else if(event.key==="Escape"){
        closeAllShapeMenus();
      }else if(event.key.length===1&&!event.ctrlKey&&!event.metaKey&&!event.altKey){
        event.preventDefault();
        openShapeMenu(index,event.key);
      }
    };
  });

  $$("[data-shape-menu]").forEach(menu=>{
    const options=menu.querySelector(".shape-picker-options");
    if(!options)return;

    options.addEventListener("wheel",event=>{
      const atTop=options.scrollTop<=0;
      const atBottom=Math.ceil(options.scrollTop+options.clientHeight)>=options.scrollHeight;
      const scrollingUp=event.deltaY<0;
      const scrollingDown=event.deltaY>0;

      // Keep the wheel inside the result list while it can still scroll.
      if((scrollingUp&&!atTop)||(scrollingDown&&!atBottom)){
        event.stopPropagation();
      }
    },{passive:true});

    options.addEventListener("touchmove",event=>{
      event.stopPropagation();
    },{passive:true});
  });

  $$("[data-shape-search]").forEach(search=>{
    const index=Number(search.dataset.shapeSearch);
    search.oninput=()=>filterShapeOptions(index,search.value);
    search.onkeydown=event=>{
      const menu=$(`[data-shape-menu="${index}"]`);
      const visible=visibleShapeOptions(menu);
      if(event.key==="ArrowDown"){
        event.preventDefault();
        const match=bestShapeOption(index,search.value);
        if(match)match.focus();
      }else if(event.key==="Enter"){
        event.preventDefault();
        const match=bestShapeOption(index,search.value);
        if(match)chooseShape(index,match.dataset.shapeOption,"trigger");
      }else if(event.key==="Escape"){
        event.preventDefault();
        closeAllShapeMenus();
        const trigger=$(`[data-shape-trigger="${index}"]`);
        if(trigger)trigger.focus();
      }else if(event.key==="Tab"){
        event.preventDefault();
        if(event.shiftKey){
          closeAllShapeMenus();
          focusAfterShape(index,true);
        }else{
          const query=search.value.trim();
          const match=query?bestShapeOption(index,query):null;
          if(match)chooseShape(index,match.dataset.shapeOption,"next");
          else{
            closeAllShapeMenus();
            focusAfterShape(index,false);
          }
        }
      }
    };
  });

  $$("[data-shape-option]").forEach(option=>{
    option.onclick=()=>chooseShape(Number(option.dataset.shapeIndex),option.dataset.shapeOption);
    option.onkeydown=event=>{
      const index=Number(option.dataset.shapeIndex);
      const menu=option.closest(".shape-picker-menu");
      const visible=visibleShapeOptions(menu);
      const position=visible.indexOf(option);
      if(event.key==="ArrowDown"){
        event.preventDefault();
        visible[Math.min(position+1,visible.length-1)]?.focus();
      }else if(event.key==="ArrowUp"){
        event.preventDefault();
        if(position<=0){
          $(`[data-shape-search="${index}"]`)?.focus();
        }else{
          visible[position-1]?.focus();
        }
      }else if(event.key==="Home"){
        event.preventDefault();
        visible[0]?.focus();
        const optionsBox=$(`[data-shape-options="${index}"]`);
        if(optionsBox)optionsBox.scrollTop=0;
      }else if(event.key==="End"){
        event.preventDefault();
        visible[visible.length-1]?.focus();
      }else if(event.key==="Escape"){
        event.preventDefault();
        closeAllShapeMenus();
        $(`[data-shape-trigger="${index}"]`)?.focus();
      }else if(event.key==="Enter"||event.key===" "){
        event.preventDefault();
        chooseShape(index,option.dataset.shapeOption);
      }else if(event.key==="Tab"){
        event.preventDefault();
        chooseShape(index,option.dataset.shapeOption,event.shiftKey?"previous":"next");
      }else if(event.key.length===1&&!event.ctrlKey&&!event.metaKey&&!event.altKey){
        event.preventDefault();
        const search=$(`[data-shape-search="${index}"]`);
        search.focus();
        search.value=event.key;
        filterShapeOptions(index,event.key);
      }
    };
  });

  document.onclick=event=>{
    if(!event.target.closest(".shape-field"))closeAllShapeMenus();
  };

  window.onresize=()=>closeAllShapeMenus();

  function handleShapeViewportScroll(event){
    const target=event.target;

    // Scrolling the results list is intentional and must not close the picker.
    if(target instanceof Element&&target.closest(".shape-picker-menu")){
      return;
    }

    // Close only when the page or another outside container is scrolled.
    closeAllShapeMenus();
  }
  window.addEventListener("scroll",handleShapeViewportScroll,true);

  const CHOICE_OPTIONS={
    grade:["60","80","A706"],
    coating:["Black","Epoxy"]
  };

  function bestChoiceMatch(key,value){
    const options=CHOICE_OPTIONS[key]||[];
    const query=String(value||"").trim().toLowerCase();
    if(!query)return options[0]||"";

    return options.find(option=>option.toLowerCase()===query)
      || options.find(option=>option.toLowerCase().startsWith(query))
      || options.find(option=>option.toLowerCase().includes(query))
      || null;
  }

  $$("[data-choice-input]").forEach(input=>{
    const key=input.dataset.choiceKey;
    const index=Number(input.dataset.i);

    const commitChoice=()=>{
      const match=bestChoiceMatch(key,input.value);
      if(match){
        lines[index][key]=match;
        input.value=match;
      }else{
        input.value=lines[index][key]||CHOICE_OPTIONS[key][0];
      }
      calculate();
    };

    input.oninput=()=>{
      const match=bestChoiceMatch(key,input.value);
      if(match)lines[index][key]=match;
    };
    input.onblur=commitChoice;
    input.onfocus=()=>input.select();
    input.onclick=()=>input.select();
    input.onkeydown=event=>{
      if(event.key==="Enter"){
        event.preventDefault();
        commitChoice();
        const row=input.closest(".line-card");
        const stops=rowTabStops(row);
        const position=stops.indexOf(input);
        const next=stops[position+1];
        if(next)next.focus();
      }
    };
  });

  function normalizeBarSize(value){
    const digits=String(value??"").replace(/\D/g,"");
    const allowed=Object.keys(weights);
    return allowed.includes(digits)?digits:null;
  }

  function refreshVisibleAutoMarks(){
    assignAutomaticBarMarks();
    $$(".line-card").forEach((card,index)=>{
      const markInput=card.querySelector(".auto-mark");
      if(markInput)markInput.value=lines[index]?.mark||"";
    });
  }

  $$("[data-size-input]").forEach(el=>{
    const updateSize=(finalize=false)=>{
      const i=+el.dataset.i;
      const normalized=normalizeBarSize(el.value);
      if(normalized){
        lines[i].barSize=normalized;
        el.value=`#${normalized}`;
        refreshVisibleAutoMarks();
        calculate();
      }else if(finalize){
        el.value=`#${lines[i].barSize}`;
      }
    };
    el.oninput=()=>updateSize(false);
    el.onblur=()=>updateSize(true);
    el.onfocus=()=>el.select();
    el.onkeydown=event=>{
      if(event.key==="Enter"){
        event.preventDefault();
        updateSize(true);
        const row=el.closest(".line-card");
        const stops=rowTabStops(row);
        const position=stops.indexOf(el);
        const next=stops[position+1];
        if(next)next.focus();
      }
    };
  });

  function updateCompactDimension(el,normalize=false){
    const i=+el.dataset.i;
    const dim=el.dataset.dimCode;
    lines[i].dims=lines[i].dims||{};
    lines[i].dims[dim]=parseShopDimension(el.value);
    syncEstimatedCutLength(lines[i],i);
    if(normalize)el.value=formatShopDimension(lines[i].dims[dim]);
    calculate();
  }

  $$("[data-dim-code]").forEach(el=>{
    el.oninput=()=>updateCompactDimension(el,false);
    el.onblur=()=>updateCompactDimension(el,true);
    el.onfocus=()=>el.select();
    el.onkeydown=event=>{
      if(event.key==="Enter"){
        event.preventDefault();
        updateCompactDimension(el,true);
        const fields=$$("[data-dim-code], [data-key='quantity']");
        const next=fields[fields.indexOf(el)+1];
        if(next)next.focus();
      }
    };
  });

  function rowTabStops(row){
    return [...row.querySelectorAll(
      'input:not([readonly]), select, button.shape-picker-trigger, button.remove'
    )].filter(el=>!el.disabled&&el.offsetParent!==null);
  }

  $$('[data-key="quantity"]').forEach(qty=>{
    qty.onfocus=()=>qty.select();
    qty.onclick=()=>qty.select();
  });

  $$(".line-card").forEach((row,rowIndex)=>{
    const stops=rowTabStops(row);
    stops.forEach((field,fieldIndex)=>{
      field.onkeydown=(event=>{
        const existing=field.onkeydown;
        return function(event){
          if(existing)existing.call(this,event);
          if(event.defaultPrevented)return;

          if(event.key==="Tab"&&!event.shiftKey&&fieldIndex===stops.length-1){
            event.preventDefault();
            const isLastRow=rowIndex===lines.length-1;
            if(isLastRow){
              addLine();
              requestAnimationFrame(()=>{
                const newRows=$$(".line-card");
                const newRow=newRows[newRows.length-1];
                const first=rowTabStops(newRow)[0];
                if(first){
                  first.focus();
                  if(typeof first.select==="function")first.select();
                }
              });
            }else{
              const nextRow=$$(".line-card")[rowIndex+1];
              const first=rowTabStops(nextRow)[0];
              if(first){
                first.focus();
                if(typeof first.select==="function")first.select();
              }
            }
          }

          if(event.key==="Tab"&&event.shiftKey&&fieldIndex===0&&rowIndex>0){
            event.preventDefault();
            const previousRow=$$(".line-card")[rowIndex-1];
            const previousStops=rowTabStops(previousRow);
            const last=previousStops[previousStops.length-1];
            if(last)last.focus();
          }
        };
      })();
    });
  });

  $$(".line-card").forEach((row,index)=>{
    row.addEventListener("focusin",()=>selectBarLine(index));
    row.addEventListener("mousedown",()=>selectBarLine(index));
  });

  if(selectedLineIndex>=lines.length)selectedLineIndex=lines.length-1;
  if(selectedLineIndex>=0)selectBarLine(selectedLineIndex);
  else updateSelectedShapePreview(-1);

  $$("[data-remove]").forEach(b=>b.onclick=()=>{
    const removedIndex=Number(b.dataset.remove);
    lines.splice(removedIndex,1);
    if(!lines.length)selectedLineIndex=-1;
    else if(selectedLineIndex>removedIndex)selectedLineIndex-=1;
    else if(selectedLineIndex===removedIndex)selectedLineIndex=Math.min(removedIndex,lines.length-1);
    renderLines();
    calculate();
  });
}
function openQuotePanel(panel){
  const library=panel==="library";
  const drawings=panel==="drawings";
  const bars=!library&&!drawings;

  $("#barListPanel").classList.toggle("hidden",!bars);
  $("#shapeLibraryPanel").classList.toggle("hidden",!library);
  $("#drawingsPanel").classList.toggle("hidden",!drawings);

  $("#barListTab").classList.toggle("active",bars);
  $("#shapeLibraryTab").classList.toggle("active",library);
  $("#drawingsTab").classList.toggle("active",drawings);

  if(!bars)$("#selectedShapePreview").classList.add("hidden");
  else if(selectedLineIndex>=0)updateSelectedShapePreview(selectedLineIndex);
}
function renderShapeLibrary(filter=""){
  const q=String(filter).trim().toLowerCase();
  const shapes=Object.entries(SHAPES).filter(([code,s])=>
    !q||code.toLowerCase().includes(q)||s.name.toLowerCase().includes(q)||s.category.toLowerCase().includes(q)
  );
  $("#shapeLibraryGrid").innerHTML=shapes.map(([code,s])=>`
    <article class="shape-card poster-shape-card">
      <div class="shape-card-top">
        <span class="shape-code">${code}</span>
        <span class="shape-category">${s.category}</span>
      </div>
      <div class="shape-card-image poster-card-image">
        <img src="${s.image}" alt="${s.name} diagram">
      </div>
      <h4>${s.name}</h4>
      <p>Available entries match the dimension letters shown on this diagram.</p>
      <div class="required-dims"><span>Entries</span><b>${s.dims.join(", ")}</b></div>
      <button class="primary use-shape" data-use-shape="${code}">Add to Bar List</button>
    </article>
  `).join("")||`<div class="empty-library">No bend types matched your search.</div>`;

  $$("[data-use-shape]").forEach(button=>button.onclick=()=>{
    const shape=button.dataset.useShape;
    const line=blankLine();
    line.shape=shape;
    line.dims={};
    SHAPES[shape].dims.forEach(d=>line.dims[d]=0);
    lines.push(line);
    selectedLineIndex=lines.length-1;
    renderLines();
    calculate();
    openQuotePanel("bars");
    $("#quoteMsg").textContent=`${SHAPES[shape].name} added to the bar list.`;
  });
}
$("#barListTab").onclick=()=>openQuotePanel("bars");
$("#shapeLibraryTab").onclick=()=>{
  renderShapeLibrary($("#shapeSearch").value);
  openQuotePanel("library");
};
$("#drawingsTab").onclick=()=>{
  renderDraftDrawings();
  openQuotePanel("drawings");
};
$("#shapeSearch").addEventListener("input",e=>renderShapeLibrary(e.target.value));
renderShapeLibrary();

function renderDraftDrawings(){
  const container=$("#draftDrawingList");
  const count=$("#drawingCount");
  if(!container||!count)return;

  count.textContent=`${draftDrawings.length} file${draftDrawings.length===1?"":"s"}`;

  if(!draftDrawings.length){
    container.innerHTML='<div class="empty-drawings">No structural drawings uploaded for this draft.</div>';
    return;
  }

  container.innerHTML=draftDrawings.map(drawing=>`
    <article class="draft-drawing-card">
      <div class="drawing-file-icon">${escapeHtml(drawing.filename.split(".").pop().toUpperCase())}</div>
      <div class="drawing-file-info">
        <strong>${escapeHtml(drawing.filename)}</strong>
        <span>${formatFileSize(drawing.sizeBytes)} · Uploaded ${new Date(drawing.uploadedAt).toLocaleString()}</span>
      </div>
      <button class="drawing-download" data-drawing-download="${drawing.id}">Download</button>
      <button class="drawing-remove" data-drawing-remove="${drawing.id}">Remove</button>
    </article>
  `).join("");

  bindDrawingButtons();
}
async function loadDraftDrawings(){
  if(!token)return;
  const result=await api("/drawings");
  draftDrawings=result.drawings||[];
  renderDraftDrawings();
}
async function uploadSelectedDrawings(){
  const input=$("#drawingFiles");
  const files=[...(input.files||[])];
  const status=$("#drawingUploadStatus");
  if(!files.length){
    status.textContent="Select at least one structural drawing.";
    return;
  }

  $("#uploadDrawings").disabled=true;
  try{
    for(let index=0;index<files.length;index++){
      const file=files[index];
      if(file.size>50*1024*1024)throw new Error(`${file.name} exceeds the 50 MB limit.`);
      status.textContent=`Uploading ${index+1} of ${files.length}: ${file.name}`;
      const response=await fetch("/api/drawings",{
        method:"POST",
        headers:{
          Authorization:`Bearer ${token}`,
          "Content-Type":file.type||"application/octet-stream",
          "X-Filename":encodeURIComponent(file.name)
        },
        body:file
      });
      const result=await response.json();
      if(!response.ok)throw new Error(result.error||`Could not upload ${file.name}.`);
      draftDrawings.push(result.drawing);
      renderDraftDrawings();
    }
    input.value="";
    status.textContent=`${files.length} drawing${files.length===1?"":"s"} uploaded successfully.`;
  }catch(error){
    status.textContent=error.message;
  }finally{
    $("#uploadDrawings").disabled=false;
  }
}
async function deleteDraftDrawing(id){
  try{
    await api(`/drawings/${id}`,{method:"DELETE"});
    draftDrawings=draftDrawings.filter(drawing=>drawing.id!==id);
    renderDraftDrawings();
  }catch(error){
    $("#drawingUploadStatus").textContent=error.message;
  }
}
async function downloadDrawingFile(id){
  try{
    const response=await fetch(`/api/drawings/${id}/download`,{
      headers:{Authorization:`Bearer ${token}`}
    });
    if(!response.ok){
      let message="Could not download drawing.";
      try{message=(await response.json()).error||message}catch{}
      throw new Error(message);
    }
    const blob=await response.blob();
    const disposition=response.headers.get("Content-Disposition")||"";
    let filename="structural-drawing";
    const utfMatch=disposition.match(/filename\*=UTF-8''([^;]+)/i);
    if(utfMatch)filename=decodeURIComponent(utfMatch[1]);
    const url=URL.createObjectURL(blob);
    const link=document.createElement("a");
    link.href=url;
    link.download=filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }catch(error){
    alert(error.message);
  }
}
function bindDrawingButtons(){
  $$("[data-drawing-download]").forEach(button=>{
    button.onclick=()=>downloadDrawingFile(button.dataset.drawingDownload);
  });
  $$("[data-drawing-remove]").forEach(button=>{
    button.onclick=()=>{
      if(confirm("Remove this drawing from the current draft?")){
        deleteDraftDrawing(button.dataset.drawingRemove);
      }
    };
  });
}
$("#uploadDrawings").onclick=uploadSelectedDrawings;
$("#drawingFiles").onchange=()=>{
  const count=$("#drawingFiles").files.length;
  $("#drawingUploadStatus").textContent=count
    ? `${count} file${count===1?"":"s"} selected. Click Upload Selected Drawings.`
    : "";
};
const drawingDropZone=$("#drawingDropZone");
drawingDropZone.ondragover=event=>{
  event.preventDefault();
  drawingDropZone.classList.add("dragging");
};
drawingDropZone.ondragleave=()=>drawingDropZone.classList.remove("dragging");
drawingDropZone.ondrop=event=>{
  event.preventDefault();
  drawingDropZone.classList.remove("dragging");
  $("#drawingFiles").files=event.dataTransfer.files;
  const count=event.dataTransfer.files.length;
  $("#drawingUploadStatus").textContent=`${count} file${count===1?"":"s"} ready to upload.`;
};

async function calculate(){
  lines.forEach(line=>line.cutLengthIn=estimateShapeLengthIn(line));
  if(selectedLineIndex>=0)updateSelectedShapePreview(selectedLineIndex);
  const calculatedLines=lines.map((line,i)=>{
    const cutLengthIn=Math.max(0,Number(line.cutLengthIn)||0);
    const cutLengthFt=cutLengthIn/12;
    const quantity=Math.max(0,Number(line.quantity)||0);
    const poundsPerFoot=weights[line.barSize]||0;
    const unitWeight=cutLengthFt*poundsPerFoot;
    const totalLengthIn=cutLengthIn*quantity;
    const lineWeight=unitWeight*quantity;

    const lengthEl=$(`[data-line-total-length="${i}"]`);
    const unitWeightEl=$(`[data-line-unit-weight="${i}"]`);
    const totalWeightEl=$(`[data-line-total-weight="${i}"]`);
    if(lengthEl)lengthEl.textContent=`Total: ${formatFeetInches(totalLengthIn)}`;
    if(unitWeightEl)unitWeightEl.textContent=`Each: ${unitWeight.toFixed(2)} lb`;
    if(totalWeightEl)totalWeightEl.textContent=`${lineWeight.toFixed(2)} lb total`;

    return {cutLengthIn,cutLengthFt,quantity,totalLengthIn,lineWeight};
  });

  const totalLengthIn=calculatedLines.reduce((sum,l)=>sum+l.totalLengthIn,0);
  const totalWeight=calculatedLines.reduce((sum,l)=>sum+l.lineWeight,0);
  const totalPieces=calculatedLines.reduce((sum,l)=>sum+l.quantity,0);

  $("#tPieces").textContent=totalPieces;
  $("#tLength").textContent=formatFeetInches(totalLengthIn);
  $("#tWeight").textContent=`${totalWeight.toFixed(1)} lb`;
  $("#projectHeading").textContent=$("#projectName").value||"New Rebar Quote";

  try{
    estimate=await api("/estimate",{method:"POST",body:JSON.stringify({lines})});
    const t=estimate.totals;
    $("#tLength").textContent=formatFeetInches((t.totalLengthFt||0)*12);
    $("#tWeight").textContent=`${t.totalWeight.toFixed(1)} lb`;
    const detailedPricing=user&&user.role==="admin";
    $("#materialRow").classList.toggle("hidden",!detailedPricing);
    $("#markupRow").classList.toggle("hidden",!detailedPricing);
    $("#fabricationRow").classList.toggle("hidden",!detailedPricing);
    $("#deliveryRow").classList.toggle("hidden",!detailedPricing);
    $("#tMaterial").textContent=money(t.materialCost);
    $("#materialBreakdown").textContent=detailedPricing
      ? `Black: ${t.blackWeight.toFixed(1)} lb / ${money(t.blackMaterialCost)} · Epoxy: ${t.epoxyWeight.toFixed(1)} lb / ${money(t.epoxyMaterialCost)}`
      : "";
    $("#materialBreakdown").classList.toggle("hidden",!detailedPricing);
    $("#tMarkup").textContent=money(t.markup);
    $("#tFab").textContent=money(t.fabrication);
    $("#tDelivery").textContent=money(t.delivery);
    $("#grandTotalLabel").textContent=detailedPricing?"Estimated Total":"Total Including Shipping";
    $("#tGrand").textContent=money(t.grandTotal);
    $("#truckText").textContent=`${t.truckCount} truckload${t.truckCount===1?"":"s"}`;
  }catch(error){
    console.error("Estimate update failed:",error);
  }
}
$("#submitQuote").onclick=async()=>{
  try{
    assignAutomaticBarMarks();
    const body={
      projectName:$("#projectName").value,
      requestedDate:$("#requestedDate").value,
      jobAddress:$("#jobAddress").value,
      notes:$("#notes").value,
      lines,
      drawingIds:draftDrawings.map(drawing=>drawing.id),
      takeoffRequested:$("#takeoffRequested").checked
    };
    const result=await api("/quotes",{
      method:"POST",
      body:JSON.stringify(body)
    });
    const submittedNumber=result.quote.quoteNumber;
    resetNewQuoteForm();
    $("#quoteMsg").textContent=`${submittedNumber} submitted for approval. The new quote form has been cleared.`;
  }catch(error){
    $("#quoteMsg").textContent=error.message;
  }
};
function quoteAsaDefaults(q){
  const digits=String(q.quoteNumber||"").replace(/\D/g,"").slice(-5);
  return {
    jobNumber:q.asa?.jobNumber||q.quoteNumber||`JOB${digits}`,
    release:q.asa?.release||`R${digits||"001"}`,
    description:q.asa?.description||"APPROVED RELEASE",
    drawing:q.asa?.drawing||"",
    materialCode:q.asa?.materialCode||"60"
  };
}
function quoteCard(q,admin=false){
  const asa=quoteAsaDefaults(q);
  const approved=q.status==="Approved";
  const exportButton=admin
    ? (approved
      ? `<button class="asa-export" data-export-asa="${q.id}">Export ASA / SHEAR 97</button>`
      : `<button class="asa-export disabled" disabled title="Approve the quote before exporting">Export ASA / SHEAR 97</button>`)
    : "";

  const adminControls=admin?`
    <div class="admin-quote-controls">
      <label>Status
        <select data-status="${q.id}">
          ${["Under Review","Approved","Rejected"].map(status=>`<option ${q.status===status?"selected":""}>${status}</option>`).join("")}
        </select>
      </label>
      <label>Admin notes
        <textarea data-note="${q.id}" placeholder="Admin notes">${q.adminNotes||""}</textarea>
      </label>
      <div class="asa-fields">
        <label>Job number<input data-asa-job="${q.id}" maxlength="10" value="${asa.jobNumber}"></label>
        <label>Release<input data-asa-release="${q.id}" maxlength="6" value="${asa.release}"></label>
        <label>Description<input data-asa-description="${q.id}" maxlength="18" value="${asa.description}"></label>
        <label>Drawing<input data-asa-drawing="${q.id}" maxlength="13" value="${asa.drawing}"></label>
        <label>Material code<input data-asa-material="${q.id}" maxlength="6" value="${asa.materialCode}"></label>
      </div>
      <button class="secondary" data-save="${q.id}">Save approval settings</button>
      ${exportButton}
    </div>`
    : "";

  return `<div class="quote-card">
    <div>
      <h3>${q.quoteNumber} — ${q.projectName}</h3>
      <p>${q.company} · ${q.jobAddress}</p>
      <p>${q.totals.totalWeight.toFixed(1)} lb · ${formatFeetInches((q.totals.totalLengthFt||0)*12)} · ${q.totals.truckCount} truckload(s) · <b>${money(q.totals.grandTotal)}</b></p>
      <p>Submitted ${new Date(q.submittedAt).toLocaleString()}</p>
      ${(q.drawings||[]).length?`
        <div class="quote-drawings">
          <strong>Structural drawings</strong>
          ${(q.drawings||[]).map(drawing=>`
            <button data-drawing-download="${drawing.id}">${escapeHtml(drawing.filename)}</button>
          `).join("")}
        </div>`:""}
      ${q.takeoffRequested?'<p class="takeoff-requested-badge">Rebar takeoff requested — awaiting review</p>':""}
      ${q.adminNotes?`<p>Admin note: ${q.adminNotes}</p>`:""}
    </div>
    <div class="quote-card-actions">
      <span class="status status-${String(q.status).toLowerCase().replace(/\s+/g,"-")}">${q.status}</span>
      ${adminControls}
    </div>
  </div>`;
}
function compactApprovalCard(q){
  const asa=quoteAsaDefaults(q);
  const approved=q.status==="Approved";
  const drawings=q.drawings||[];
  const statusClass=String(q.status).toLowerCase().replace(/\s+/g,"-");
  const submittedDate=new Date(q.submittedAt);
  const requested=q.requestedDate
    ? new Date(`${q.requestedDate}T12:00:00`).toLocaleDateString()
    : "Not specified";

  return `<article class="compact-approval-card" data-approval-status="${escapeHtml(q.status)}">
    <div class="compact-approval-summary">
      <div class="approval-identity">
        <strong>${escapeHtml(q.quoteNumber)}</strong>
        <span>${escapeHtml(q.projectName)}</span>
        <small>${escapeHtml(q.company)}</small>
      </div>

      <div class="approval-metric">
        <small>Weight</small>
        <b>${q.totals.totalWeight.toFixed(0)} lb</b>
      </div>
      <div class="approval-metric">
        <small>Total</small>
        <b>${money(q.totals.grandTotal)}</b>
      </div>
      <div class="approval-metric">
        <small>Submitted</small>
        <b>${submittedDate.toLocaleDateString()}</b>
      </div>

      <select class="compact-status-select" data-status="${q.id}" aria-label="Quote status">
        ${["Submitted","Under Review","Approved","Rejected"].map(status=>
          `<option value="${status}" ${q.status===status?"selected":""}>${status}</option>`
        ).join("")}
      </select>

      <button class="compact-save-button" data-save="${q.id}">Save</button>

      <details class="compact-approval-details">
        <summary>Details</summary>
        <div class="compact-detail-grid">
          <div class="compact-project-details">
            <span><small>Address</small><b>${escapeHtml(q.jobAddress||"—")}</b></span>
            <span><small>Requested delivery</small><b>${escapeHtml(requested)}</b></span>
            <span><small>Length</small><b>${formatFeetInches((q.totals.totalLengthFt||0)*12)}</b></span>
            <span><small>Truckloads</small><b>${q.totals.truckCount}</b></span>
            <span><small>Pieces</small><b>${q.totals.totalPieces||0}</b></span>
            <span><small>Status</small><b class="status status-${statusClass}">${escapeHtml(q.status)}</b></span>
          </div>

          <label class="compact-admin-notes">Admin notes
            <textarea data-note="${q.id}" placeholder="Internal approval notes">${escapeHtml(q.adminNotes||"")}</textarea>
          </label>

          <div class="compact-asa-fields">
            <label>Job<input data-asa-job="${q.id}" maxlength="10" value="${escapeHtml(asa.jobNumber)}"></label>
            <label>Release<input data-asa-release="${q.id}" maxlength="6" value="${escapeHtml(asa.release)}"></label>
            <label>Description<input data-asa-description="${q.id}" maxlength="18" value="${escapeHtml(asa.description)}"></label>
            <label>Drawing<input data-asa-drawing="${q.id}" maxlength="13" value="${escapeHtml(asa.drawing)}"></label>
            <label>Material<input data-asa-material="${q.id}" maxlength="6" value="${escapeHtml(asa.materialCode)}"></label>
          </div>

          ${drawings.length?`
            <div class="compact-drawing-list">
              <small>Structural drawings</small>
              ${drawings.map(drawing=>
                `<button data-drawing-download="${drawing.id}">${escapeHtml(drawing.filename)}</button>`
              ).join("")}
            </div>`:""}

          ${q.takeoffRequested?'<span class="takeoff-requested-badge">Manual rebar takeoff requested</span>':""}

          <div class="compact-approval-actions">
            <button class="quote-delete-button"
              data-delete-quote="${q.id}"
              data-delete-number="${escapeHtml(q.quoteNumber)}"
              data-delete-project="${escapeHtml(q.projectName)}">
              Delete Quote
            </button>
            <button class="secondary" data-save="${q.id}">Save approval settings</button>
            ${approved
              ? `<button class="asa-export" data-export-asa="${q.id}">Export ASA / SHEAR 97</button>`
              : `<button class="asa-export disabled" disabled title="Approve the quote before exporting">Export ASA / SHEAR 97</button>`}
          </div>
        </div>
      </details>
    </div>
  </article>`;
}

function renderFilteredQuoteApprovals(quotes){
  const filter=$("#approvalStatusFilter")?.value||"all";
  const filtered=filter==="all"
    ? quotes
    : quotes.filter(quote=>quote.status===filter);

  $("#approvalQuoteCount").textContent=`${filtered.length} quote${filtered.length===1?"":"s"}`;
  $("#adminQuotes").innerHTML=filtered.length
    ? filtered.map(compactApprovalCard).join("")
    : '<div class="empty-approval-list">No quotes match this status.</div>';

  bindApprovalControls();
}

async function deleteSubmittedQuote(button){
  const id=button.dataset.deleteQuote;
  const quoteNumber=button.dataset.deleteNumber;
  const projectName=button.dataset.deleteProject;
  const confirmed=confirm(
    `Permanently delete ${quoteNumber} — ${projectName}?\n\n` +
    "This will remove the quote and its attached structural drawings. This action cannot be undone."
  );
  if(!confirmed)return;

  button.disabled=true;
  const originalText=button.textContent;
  button.textContent="Deleting…";

  try{
    await api(`/quotes/${id}`,{method:"DELETE"});
    await loadQuoteApprovals();
  }catch(error){
    alert(error.message);
    button.disabled=false;
    button.textContent=originalText;
  }
}

function bindApprovalControls(){
  $$("[data-save]").forEach(button=>button.onclick=async()=>{
    const id=button.dataset.save;
    const statusField=$(`[data-status="${id}"]`);
    const noteField=$(`[data-note="${id}"]`);
    const body={
      status:statusField?.value||"Under Review",
      adminNotes:noteField?.value||"",
      asa:{
        jobNumber:$(`[data-asa-job="${id}"]`)?.value||"",
        release:$(`[data-asa-release="${id}"]`)?.value||"",
        description:$(`[data-asa-description="${id}"]`)?.value||"",
        drawing:$(`[data-asa-drawing="${id}"]`)?.value||"",
        materialCode:$(`[data-asa-material="${id}"]`)?.value||"60"
      }
    };

    button.disabled=true;
    const originalText=button.textContent;
    button.textContent="Saving…";

    try{
      await api(`/quotes/${id}`,{
        method:"PATCH",
        body:JSON.stringify(body)
      });
      await loadQuoteApprovals();
    }catch(error){
      alert(error.message);
      button.disabled=false;
      button.textContent=originalText;
    }
  });

  $$("[data-delete-quote]").forEach(button=>{
    button.onclick=()=>deleteSubmittedQuote(button);
  });

  bindAsaExportButtons();
  bindDrawingButtons();
}

async function downloadAsaQuote(id){
  try{
    const response=await fetch(`/api/quotes/${id}/export-asa`,{
      headers:{Authorization:`Bearer ${token}`}
    });
    if(!response.ok){
      let message="ASA export failed.";
      try{message=(await response.json()).error||message}catch{}
      throw new Error(message);
    }
    const blob=await response.blob();
    const disposition=response.headers.get("Content-Disposition")||"";
    const match=disposition.match(/filename="([^"]+)"/i);
    const filename=match?match[1]:"BAR_LIST.ASA";
    const url=URL.createObjectURL(blob);
    const link=document.createElement("a");
    link.href=url;
    link.download=filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }catch(error){
    alert(error.message);
  }
}
function bindAsaExportButtons(){
  $$("[data-export-asa]").forEach(button=>{
    button.onclick=()=>downloadAsaQuote(button.dataset.exportAsa);
  });
}
async function loadQuotes(){
  const r=await api("/quotes");
  $("#quoteList").innerHTML=r.quotes.length?r.quotes.map(q=>quoteCard(q)).join(""):"<p>No quotes submitted.</p>";
  bindAsaExportButtons();
  bindDrawingButtons();
}
function accountStatusLabel(status){
  return {
    pending:"Pending Approval",
    approved:"Approved",
    rejected:"Rejected"
  }[status]||status;
}
function accountCard(account){
  const created=account.createdAt?new Date(account.createdAt).toLocaleString():"Unknown";
  const changed=account.passwordChangedAt
    ? new Date(account.passwordChangedAt).toLocaleString()
    : "Never reset by administrator";
  const pending=account.accountStatus==="pending";
  const approved=account.accountStatus==="approved";
  const rejected=account.accountStatus==="rejected";

  return `<article class="account-card status-${account.accountStatus}">
    <div class="account-card-main">
      <div class="account-identity">
        <h3>${escapeHtml(account.company)}</h3>
        <p>${escapeHtml(account.email)}</p>
        <small>Registered ${escapeHtml(created)}</small>
      </div>
      <span class="account-status">${accountStatusLabel(account.accountStatus)}</span>
    </div>

    <div class="account-card-actions">
      <button class="account-approve" data-account-approve="${account.id}" ${approved?"disabled":""}>
        ${approved?"Approved":"Approve"}
      </button>
      <button class="account-pending" data-account-pending="${account.id}" ${pending?"disabled":""}>
        Set Pending
      </button>
      <button class="account-reject" data-account-reject="${account.id}" ${rejected?"disabled":""}>
        ${rejected?"Rejected":"Reject"}
      </button>
    </div>

    <details class="account-security">
      <summary>Password & account controls</summary>
      <div class="account-security-body">
        <div class="account-password-note">
          Existing passwords cannot be viewed. Set a new password to replace the old one.
          <small>Last administrator reset: ${escapeHtml(changed)}</small>
        </div>

        <label class="account-password-field">
          New password
          <div class="account-password-input-row">
            <input type="password"
              minlength="8"
              maxlength="128"
              autocomplete="new-password"
              data-account-password="${account.id}"
              placeholder="At least 8 characters">
            <button type="button"
              class="account-password-toggle"
              data-account-password-toggle="${account.id}">
              Show
            </button>
          </div>
        </label>

        <div class="account-security-actions">
          ${approved?`
            <button type="button"
              class="account-promote-admin"
              data-account-promote-admin="${account.id}"
              data-account-company="${escapeHtml(account.company)}"
              data-account-email="${escapeHtml(account.email)}">
              Promote to Admin
            </button>`:""}
          <button type="button"
            class="account-password-save"
            data-account-password-save="${account.id}">
            Set New Password
          </button>
          <button type="button"
            class="account-delete"
            data-account-delete="${account.id}"
            data-account-company="${escapeHtml(account.company)}"
            data-account-email="${escapeHtml(account.email)}">
            Delete Customer
          </button>
        </div>

        <span class="account-security-status" data-account-security-status="${account.id}"></span>
      </div>
    </details>
  </article>`;
}
async function updateAccountApproval(id,status){
  try{
    await api(`/accounts/${id}/status`,{
      method:"PATCH",
      body:JSON.stringify({status})
    });
    await loadAccounts();
  }catch(error){
    alert(error.message);
  }
}
async function setCustomerPassword(button){
  const id=button.dataset.accountPasswordSave;
  const input=$(`[data-account-password="${id}"]`);
  const status=$(`[data-account-security-status="${id}"]`);
  const password=input?.value||"";

  if(password.length<8){
    status.className="account-security-status failed";
    status.textContent="Enter a password with at least 8 characters.";
    input?.focus();
    return;
  }

  button.disabled=true;
  const originalText=button.textContent;
  button.textContent="Saving…";
  status.className="account-security-status saving";
  status.textContent="Updating password…";

  try{
    await api(`/accounts/${id}/password`,{
      method:"PATCH",
      body:JSON.stringify({password})
    });
    input.value="";
    input.type="password";
    const toggle=$(`[data-account-password-toggle="${id}"]`);
    if(toggle)toggle.textContent="Show";
    status.className="account-security-status saved";
    status.textContent="Password updated successfully.";
  }catch(error){
    status.className="account-security-status failed";
    status.textContent=error.message;
  }finally{
    button.disabled=false;
    button.textContent=originalText;
  }
}

async function deleteCustomerAccount(button){
  const id=button.dataset.accountDelete;
  const company=button.dataset.accountCompany;
  const email=button.dataset.accountEmail;
  const confirmed=confirm(
    `Permanently delete the customer account for ${company} (${email})?\n\n` +
    "Submitted quotes will remain in Quote Approvals for business records. " +
    "Unsubmitted structural drawings will be deleted. This action cannot be undone."
  );
  if(!confirmed)return;

  button.disabled=true;
  const originalText=button.textContent;
  button.textContent="Deleting…";

  try{
    await api(`/accounts/${id}`,{method:"DELETE"});
    await loadAccounts();
  }catch(error){
    alert(error.message);
    button.disabled=false;
    button.textContent=originalText;
  }
}

function toggleCustomerPassword(button){
  const id=button.dataset.accountPasswordToggle;
  const input=$(`[data-account-password="${id}"]`);
  if(!input)return;

  const show=input.type==="password";
  input.type=show?"text":"password";
  button.textContent=show?"Hide":"Show";
  input.focus();
}

function bindAccountApprovalButtons(){
  $$("[data-account-approve]").forEach(button=>{
    button.onclick=()=>updateAccountApproval(button.dataset.accountApprove,"approved");
  });
  $$("[data-account-pending]").forEach(button=>{
    button.onclick=()=>updateAccountApproval(button.dataset.accountPending,"pending");
  });
  $$("[data-account-reject]").forEach(button=>{
    button.onclick=()=>{
      const confirmed=confirm("Reject this customer account? The user will not be able to sign in.");
      if(confirmed)updateAccountApproval(button.dataset.accountReject,"rejected");
    };
  });
  $$("[data-account-password-toggle]").forEach(button=>{
    button.onclick=()=>toggleCustomerPassword(button);
  });
  $$("[data-account-password-save]").forEach(button=>{
    button.onclick=()=>setCustomerPassword(button);
  });
  $$("[data-account-delete]").forEach(button=>{
    button.onclick=()=>deleteCustomerAccount(button);
  });
  $$("[data-account-promote-admin]").forEach(button=>{
    button.onclick=()=>promoteCustomerToAdmin(button);
  });
}

function adminUserCard(administrator,currentAdminId){
  const isCurrent=administrator.id===currentAdminId;
  const granted=administrator.adminGrantedAt
    ? new Date(administrator.adminGrantedAt).toLocaleString()
    : "Unknown";
  const reset=administrator.passwordChangedAt
    ? new Date(administrator.passwordChangedAt).toLocaleString()
    : "Never reset in portal";

  return `<article class="admin-user-card ${administrator.primaryAdmin?"primary-admin":""}">
    <div class="admin-user-card-head">
      <div>
        <h3>${escapeHtml(administrator.company)}</h3>
        <p>${escapeHtml(administrator.email)}</p>
        <small>Admin since ${escapeHtml(granted)}</small>
      </div>
      <div class="admin-user-badges">
        ${administrator.primaryAdmin?'<span class="primary-admin-badge">Recovery Admin</span>':""}
        ${isCurrent?'<span class="current-admin-badge">You</span>':""}
      </div>
    </div>

    <div class="admin-user-audit">
      <span>Granted by <b>${escapeHtml(administrator.adminGrantedBy||"Unknown")}</b></span>
      <span>Password reset <b>${escapeHtml(reset)}</b></span>
    </div>

    ${administrator.primaryAdmin?`
      <div class="primary-admin-note">
        Email and password are synchronized from Render environment variables.
      </div>`:`
      <div class="admin-user-security">
        <label>Set new password
          <div class="admin-password-row">
            <input type="password" minlength="8" maxlength="128"
              autocomplete="new-password"
              data-admin-password="${administrator.id}"
              placeholder="At least 8 characters">
            <button type="button"
              data-admin-password-toggle="${administrator.id}">
              Show
            </button>
          </div>
        </label>
        <div class="admin-user-actions">
          <button type="button" class="admin-password-save"
            data-admin-password-save="${administrator.id}">
            Reset Password
          </button>
          <button type="button" class="admin-access-remove"
            data-admin-access-remove="${administrator.id}"
            data-admin-name="${escapeHtml(administrator.company)}"
            ${isCurrent?"disabled title=\"Another administrator must remove your access\"":""}>
            Remove Admin Access
          </button>
        </div>
        <span class="admin-user-message" data-admin-message="${administrator.id}"></span>
      </div>`}
  </article>`;
}

function togglePasswordInput(input,button){
  if(!input)return;
  const showing=input.type==="text";
  input.type=showing?"password":"text";
  button.textContent=showing?"Show":"Hide";
  input.focus();
}

async function createAdministrator(){
  const company=$("#newAdminCompany").value.trim();
  const email=$("#newAdminEmail").value.trim();
  const password=$("#newAdminPassword").value;
  const button=$("#createAdminUser");
  const status=$("#createAdminStatus");

  button.disabled=true;
  status.className="admin-user-message saving";
  status.textContent="Creating administrator…";

  try{
    await api("/admin-users",{
      method:"POST",
      body:JSON.stringify({company,email,password})
    });
    $("#newAdminCompany").value="";
    $("#newAdminEmail").value="";
    $("#newAdminPassword").value="";
    $("#newAdminPassword").type="password";
    $("#toggleNewAdminPassword").textContent="Show";
    status.className="admin-user-message saved";
    status.textContent="Administrator created.";
    await loadAccounts();
  }catch(error){
    status.className="admin-user-message failed";
    status.textContent=error.message;
  }finally{
    button.disabled=false;
  }
}

async function resetAdministratorPassword(button){
  const id=button.dataset.adminPasswordSave;
  const input=$(`[data-admin-password="${id}"]`);
  const message=$(`[data-admin-message="${id}"]`);
  const password=input?.value||"";

  button.disabled=true;
  message.className="admin-user-message saving";
  message.textContent="Updating password…";

  try{
    await api(`/admin-users/${id}/password`,{
      method:"PATCH",
      body:JSON.stringify({password})
    });
    input.value="";
    input.type="password";
    const toggle=$(`[data-admin-password-toggle="${id}"]`);
    if(toggle)toggle.textContent="Show";
    message.className="admin-user-message saved";
    message.textContent="Password updated.";
  }catch(error){
    message.className="admin-user-message failed";
    message.textContent=error.message;
  }finally{
    button.disabled=false;
  }
}

async function removeAdministratorAccess(button){
  const id=button.dataset.adminAccessRemove;
  const name=button.dataset.adminName;
  if(!confirm(
    `Remove administrator access from ${name}?\n\n` +
    "The account will remain active as an approved customer."
  ))return;

  button.disabled=true;
  try{
    await api(`/admin-users/${id}/access`,{method:"DELETE"});
    await loadAccounts();
  }catch(error){
    alert(error.message);
    button.disabled=false;
  }
}

async function promoteCustomerToAdmin(button){
  const id=button.dataset.accountPromoteAdmin;
  const company=button.dataset.accountCompany;
  const email=button.dataset.accountEmail;
  if(!confirm(
    `Grant administrator access to ${company} (${email})?\n\n` +
    "This user will be able to manage pricing, accounts, approvals, and exports."
  ))return;

  button.disabled=true;
  try{
    await api(`/accounts/${id}/promote-admin`,{method:"POST"});
    await loadAccounts();
  }catch(error){
    alert(error.message);
    button.disabled=false;
  }
}

function bindAdminUserControls(){
  $("#createAdminUser").onclick=createAdministrator;
  $("#toggleNewAdminPassword").onclick=()=>togglePasswordInput(
    $("#newAdminPassword"),
    $("#toggleNewAdminPassword")
  );

  $$("[data-admin-password-toggle]").forEach(button=>{
    button.onclick=()=>togglePasswordInput(
      $(`[data-admin-password="${button.dataset.adminPasswordToggle}"]`),
      button
    );
  });
  $$("[data-admin-password-save]").forEach(button=>{
    button.onclick=()=>resetAdministratorPassword(button);
  });
  $$("[data-admin-access-remove]").forEach(button=>{
    button.onclick=()=>removeAdministratorAccess(button);
  });
  $$("[data-account-promote-admin]").forEach(button=>{
    button.onclick=()=>promoteCustomerToAdmin(button);
  });
}

async function loadAccounts(){
  if(!user||user.role!=="admin"){
    $("#accountsTab").classList.add("hidden");
    $("#accountsView").classList.add("hidden");
    return;
  }

  const [customerResult,adminResult]=await Promise.all([
    api("/accounts"),
    api("/admin-users")
  ]);
  const accounts=customerResult.users||[];
  const administrators=adminResult.administrators||[];
  const pendingCount=accounts.filter(account=>account.accountStatus==="pending").length;

  $("#adminUserCount").textContent=`${administrators.length} admin${administrators.length===1?"":"s"}`;
  $("#adminUserList").innerHTML=administrators.length
    ? administrators.map(admin=>adminUserCard(admin,adminResult.currentAdminId)).join("")
    : '<div class="card empty-accounts">No administrators found.</div>';

  $("#pendingAccountCount").textContent=`${pendingCount} pending`;
  $("#accountApprovalList").innerHTML=accounts.length
    ? accounts.map(accountCard).join("")
    : '<div class="card empty-accounts">No customer accounts have registered yet.</div>';

  bindAccountApprovalButtons();
  bindAdminUserControls();
}

let approvalQuotesCache=[];

async function loadQuoteApprovals(){
  if(!user||user.role!=="admin"){
    $("#approvalsTab").classList.add("hidden");
    $("#approvalsView").classList.add("hidden");
    return;
  }

  const result=await api("/quotes");
  approvalQuotesCache=result.quotes||[];
  renderFilteredQuoteApprovals(approvalQuotesCache);

  $("#approvalStatusFilter").onchange=()=>{
    renderFilteredQuoteApprovals(approvalQuotesCache);
  };
}

async function loadAdmin(){
  if(!user||user.role!=="admin"){
    $("#adminTab").classList.add("hidden");
    $("#adminView").classList.add("hidden");
    return;
  }

  const sr=await api("/settings");
  const s=sr.settings;
  const materialSizes=["3","4","5","6","7","8","9","10","11","14","18"];
  const pricingFields=[
    ["markupPercent","Markup percentage","0.01"],
    ["fabricationPerLb","Fabrication charge per lb","0.0001"],
    ["truckCapacityLb","Truck capacity (lb)","1"],
    ["chargePerTruck","Delivery charge per truck","0.01"],
    ["taxPercent","Tax percentage","0.01"],
    ["quoteValidityDays","Quote validity (days)","1"]
  ];

  $("#settingsForm").innerHTML=`
    <section class="material-rate-section">
      <div class="material-rate-heading">
        <div>
          <p class="eyebrow">MATERIAL COST PER POUND</p>
          <h3>Rates by bar size and coating</h3>
        </div>
        <small>Enter your cost per lb for every standard size.</small>
      </div>

      <div class="material-rate-matrix">
        <div class="material-rate-row material-rate-header">
          <b>Bar size</b>
          <b>Black</b>
          <b>Epoxy</b>
        </div>
        ${materialSizes.map(size=>`
          <div class="material-rate-row">
            <strong>#${size}</strong>
            <label>
              <span>Black #${size}</span>
              <input type="number" min="0" max="100" step="0.0001"
                data-material-size="${size}"
                data-material-coating="Black"
                value="${s.materialRatesBySize?.[size]?.Black??0}">
            </label>
            <label>
              <span>Epoxy #${size}</span>
              <input type="number" min="0" max="100" step="0.0001"
                data-material-size="${size}"
                data-material-coating="Epoxy"
                value="${s.materialRatesBySize?.[size]?.Epoxy??0}">
            </label>
          </div>
        `).join("")}
      </div>
    </section>

    <section class="general-pricing-section">
      <div class="material-rate-heading">
        <div>
          <p class="eyebrow">OTHER PRICING</p>
          <h3>Markup, fabrication and delivery</h3>
        </div>
      </div>
      <div class="pricing-settings-grid">
        ${pricingFields.map(([key,label,step])=>`
          <label>${label}
            <input type="number" min="0" step="${step}"
              data-setting="${key}" value="${s[key]}">
          </label>
        `).join("")}
      </div>
    </section>

    <div class="pricing-save-row">
      <button id="saveSettings" type="button" class="primary">Save pricing</button>
      <span id="pricingSaveStatus" class="pricing-save-status"></span>
    </div>`;
  $("#saveSettings").onclick=async()=>{
    const button=$("#saveSettings");
    const status=$("#pricingSaveStatus");
    const body={materialRatesBySize:{}};

    $$("[data-material-size]").forEach(input=>{
      const size=input.dataset.materialSize;
      const coating=input.dataset.materialCoating;
      body.materialRatesBySize[size]??={};
      body.materialRatesBySize[size][coating]=input.value;
    });

    $$("[data-setting]").forEach(input=>{
      body[input.dataset.setting]=input.value;
    });

    button.disabled=true;
    status.className="pricing-save-status saving";
    status.textContent="Saving to Supabase…";

    try{
      const result=await api("/settings",{
        method:"PUT",
        body:JSON.stringify(body)
      });

      $$("[data-material-size]").forEach(input=>{
        const size=input.dataset.materialSize;
        const coating=input.dataset.materialCoating;
        input.value=result.settings.materialRatesBySize[size][coating];
      });
      $$("[data-setting]").forEach(input=>{
        input.value=result.settings[input.dataset.setting];
      });

      status.className="pricing-save-status saved";
      status.textContent=`Saved ${new Date(result.savedAt).toLocaleString()}`;
      await calculate();
    }catch(error){
      status.className="pricing-save-status failed";
      status.textContent=error.message;
    }finally{
      button.disabled=false;
    }
  };
}
(async()=>{
  if(token){
    try{
      const result=await api("/me");
      user=result.user;
      showApp();
    }catch(error){
      if(token)showAuth();
    }
  }else{
    showAuth();
  }
})();

$("#projectName").addEventListener("input",()=>{$("#projectHeading").textContent=$("#projectName").value||"New Rebar Quote"});
