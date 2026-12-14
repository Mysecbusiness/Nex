const $ = (id) => document.getElementById(id);
const today = new Date();
const todayISO = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0,10);
$("year").textContent = new Date().getFullYear();
$("ageAsOf").value = todayISO;
$("dateEnd").value = todayISO;
$("baseDate").value = todayISO;
$("dateStart").value = todayISO;

const units = {
  length: { Meter:1, Kilometer:1000, Centimeter:.01, Millimeter:.001, Mile:1609.344, Yard:.9144, Foot:.3048, Inch:.0254 },
  weight: { Kilogram:1, Gram:.001, Milligram:.000001, Pound:.45359237, Ounce:.028349523125, Tonne:1000 },
  temperature: { Celsius:"c", Fahrenheit:"f", Kelvin:"k" },
  area: { "Square meter":1, "Square kilometer":1000000, "Square centimeter":.0001, Hectare:10000, Acre:4046.8564224, "Square foot":.09290304 },
  volume: { Liter:1, Milliliter:.001, "Cubic meter":1000, "US gallon":3.785411784, "US cup":.2365882365, "US pint":.473176473 },
  speed: { "Meter/second":1, "Kilometer/hour":.2777777778, "Mile/hour":.44704, Knot:.514444 },
  time: { Second:1, Minute:60, Hour:3600, Day:86400, Week:604800 }
};
let activeCategory = "length";
function fillUnitSelects() {
  const names = Object.keys(units[activeCategory]);
  $("fromUnit").innerHTML = names.map(n=>`<option>${n}</option>`).join("");
  $("toUnit").innerHTML = names.map(n=>`<option>${n}</option>`).join("");
  const defaults = {length:["Meter","Kilometer"],weight:["Kilogram","Pound"],temperature:["Celsius","Fahrenheit"],area:["Square meter","Square foot"],volume:["Liter","US gallon"],speed:["Kilometer/hour","Mile/hour"],time:["Hour","Minute"]};
  $("fromUnit").value = defaults[activeCategory][0];
  $("toUnit").value = defaults[activeCategory][1];
  convertUnits();
}
function convertTemperature(value, from, to) {
  let c = from==="Celsius" ? value : from==="Fahrenheit" ? (value-32)*5/9 : value-273.15;
  return to==="Celsius" ? c : to==="Fahrenheit" ? c*9/5+32 : c+273.15;
}
function formatNumber(n) {
  if (!Number.isFinite(n)) return "—";
  return Number(n.toPrecision(10)).toLocaleString(undefined,{maximumFractionDigits:8});
}
function convertUnits() {
  const raw = $("fromValue").value;
  if (raw.trim()==="") { $("toValue").value=""; $("resultText").textContent="Enter a value to convert"; return; }
  const value = Number(raw), from=$("fromUnit").value, to=$("toUnit").value;
  if (!Number.isFinite(value)) return;
  let result;
  if(activeCategory==="temperature") result=convertTemperature(value,from,to);
  else result=value*units[activeCategory][from]/units[activeCategory][to];
  const formatted=formatNumber(result);
  $("toValue").value=formatted;
  $("resultText").textContent=`${formatNumber(value)} ${from} = ${formatted} ${to}`;
}
$("categoryList").addEventListener("click",e=>{
  const btn=e.target.closest("[data-category]"); if(!btn)return;
  activeCategory=btn.dataset.category;
  document.querySelectorAll(".category-button").forEach(b=>b.classList.toggle("selected",b===btn));
  fillUnitSelects();
});
["fromValue","fromUnit","toUnit"].forEach(id=>$(id).addEventListener("input",convertUnits));
$("swapUnits").addEventListener("click",()=>{const a=$("fromUnit").value;$("fromUnit").value=$("toUnit").value;$("toUnit").value=a;convertUnits();});
$("copyResult").addEventListener("click",async()=>{try{await navigator.clipboard.writeText($("resultText").textContent);$("copyResult").textContent="Copied!";setTimeout(()=>$("copyResult").textContent="Copy",1300);}catch{$("copyResult").textContent="Select result";}});
fillUnitSelects();

function parseDate(id){const v=$(id).value;if(!v)return null;const [y,m,d]=v.split("-").map(Number);return new Date(Date.UTC(y,m-1,d));}
function dateDiff(a,b){return Math.round((b-a)/86400000);}
function plural(n,word){return `${n} ${word}${n===1?"":"s"}`;}
$("calculateAge").addEventListener("click",()=>{
  const birth=parseDate("birthDate"), asOf=parseDate("ageAsOf");
  if(!birth||!asOf){$("ageOutput").textContent="Please select both dates.";return;}
  if(birth>asOf){$("ageOutput").textContent="Date of birth must be on or before the calculation date.";return;}
  let years=asOf.getUTCFullYear()-birth.getUTCFullYear();
  let months=asOf.getUTCMonth()-birth.getUTCMonth();
  let days=asOf.getUTCDate()-birth.getUTCDate();
  if(days<0){months--;const daysInPreviousMonth=new Date(Date.UTC(asOf.getUTCFullYear(),asOf.getUTCMonth(),0)).getUTCDate();days+=daysInPreviousMonth;}
  if(months<0){years--;months+=12;}
  const totalDays=dateDiff(birth,asOf);
  $("ageOutput").innerHTML=`<strong>${plural(years,"year")}, ${plural(months,"month")} and ${plural(days,"day")}</strong><br>That is ${totalDays.toLocaleString()} total days, or about ${Math.floor(totalDays/7).toLocaleString()} weeks.`;
});

$("calculateDifference").addEventListener("click",()=>{
  const a=parseDate("dateStart"),b=parseDate("dateEnd");
  if(!a||!b){$("differenceOutput").textContent="Please select both dates.";return;}
  const days=Math.abs(dateDiff(a,b)), years=Math.floor(days/365.2425), months=Math.floor((days-years*365.2425)/30.436875);
  const direction=a.getTime()===b.getTime()?"Both dates are the same.":a<b?"End date is after the start date.":"End date is before the start date.";
  $("differenceOutput").innerHTML=`<strong>${days.toLocaleString()} days</strong><br>Approximate breakdown: ${years} years, ${months} months and ${days%30} days. ${direction}`;
});
document.querySelectorAll(".mode-tab").forEach(btn=>btn.addEventListener("click",()=>{
  document.querySelectorAll(".mode-tab").forEach(b=>b.classList.toggle("active",b===btn));
  $("differenceMode").hidden=btn.dataset.mode!=="difference";
  $("addMode").hidden=btn.dataset.mode!=="add";
}));
$("calculateAddDate").addEventListener("click",()=>{
  const base=parseDate("baseDate"), count=Number($("dayCount").value);
  if(!base||!Number.isFinite(count)||count<0){$("addOutput").textContent="Enter a valid date and a non-negative number of days.";return;}
  const result=new Date(base.getTime()+(($("dateOperation").value==="add"?1:-1)*Math.floor(count))*86400000);
  const formatted=result.toLocaleDateString(undefined,{year:"numeric",month:"long",day:"numeric",timeZone:"UTC"});
  $("addOutput").innerHTML=`<strong>${formatted}</strong><br>${$("dateOperation").value==="add"?"Added":"Subtracted"} ${Math.floor(count)} days.`;
});

$("toolSearch").addEventListener("input",()=>{
  const q=$("toolSearch").value.trim().toLowerCase();let shown=0;
  document.querySelectorAll(".tool-card").forEach(card=>{const match=(card.dataset.search+" "+card.innerText).toLowerCase().includes(q);card.hidden=!match;if(match)shown++;});
  $("noResults").hidden=shown!==0;
});
$("themeToggle").addEventListener("click",()=>{document.body.classList.toggle("dark");$("themeToggle").textContent=document.body.classList.contains("dark")?"☀":"☾";});
$("menuToggle").addEventListener("click",()=>{const open=$("mainNav").classList.toggle("open");$("menuToggle").setAttribute("aria-expanded",String(open));$("menuToggle").setAttribute("aria-label",open?"Close navigation":"Open navigation");});
document.querySelectorAll(".main-nav a").forEach(a=>a.addEventListener("click",()=>{$("mainNav").classList.remove("open");$("menuToggle").setAttribute("aria-expanded","false");$("menuToggle").setAttribute("aria-label","Open navigation");}));
