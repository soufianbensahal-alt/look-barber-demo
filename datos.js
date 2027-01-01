// Conexión con la base de datos. La clave es la pública; los permisos se controlan en el servidor.
const API={url:'https://utpdujmmaqfjssirfhcx.supabase.co',key:'sb_publishable_-dtnH3rwQc4n0GmyhIrO7g_zIaTQ4du',
 /* true = confirmar el registro con un código por correo. Requiere un servicio de envío configurado. */
 emailCode:false};
const store={get:k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set:(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let token=store.get('look-token'), staff=store.get('look-staff');
async function call(path,body,bearer){
 const h={apikey:API.key,'Content-Type':'application/json'};if(bearer)h.Authorization='Bearer '+bearer;
 let r;try{r=await fetch(API.url+path,{method:'POST',headers:h,body:JSON.stringify(body),signal:AbortSignal.timeout(12000)})}catch(e){throw new Error('OFFLINE')}
 const data=await r.json().catch(()=>null);
 if(!r.ok){const err=new Error(data?.message||data?.error_description||data?.msg||'ERROR');err.status=r.status;throw err}
 return data;
}
function setStaff(s){staff=s&&{access:s.access_token,refresh:s.refresh_token,until:Date.now()+(s.expires_in-60)*1000};store.set('look-staff',staff)}
async function signIn(email,password){setStaff(await call('/auth/v1/token?grant_type=password',{email,password}))}
async function staffToken(){
 if(!staff)throw new Error('NOT_STAFF');
 if(Date.now()>staff.until){
  try{setStaff(await call('/auth/v1/token?grant_type=refresh_token',{refresh_token:staff.refresh}))}
  catch(e){if(e.message!=='OFFLINE'){setStaff(null);throw new Error('NOT_STAFF')}throw e}
 }
 return staff.access;
}
const sendCode=email=>call('/auth/v1/otp',{email,create_user:true});
/* confirma el código y devuelve la tarjeta, creándola si es la primera vez */
async function confirmCode(p,code){
 const s=await call('/auth/v1/verify',{type:'email',email:p.email,token:code});
 return await call('/rest/v1/rpc/my_account',{},s.access_token)||await call('/rest/v1/rpc/register_email',{p_name:p.name,p_phone:p.phone,p_ref:p.ref},s.access_token);
}
const rpc=(fn,args={})=>call('/rest/v1/rpc/'+fn,args);
const staffRpc=async(fn,args={})=>call('/rest/v1/rpc/'+fn,args,await staffToken());
const MESSAGES={OFFLINE:'Sin conexión. Inténtalo de nuevo.',PHONE_EXISTS:'Ese teléfono ya está registrado. Pide al barbero tu acceso.',BAD_CODE:'Ese código no existe',BAD_DATA:'Revisa el nombre y el teléfono',TOO_MANY:'Demasiados registros ahora mismo. Prueba más tarde.',NOT_STAFF:'Entra como barbero',QR_USED:'Ese QR ya se ha usado o ha caducado. Escanea el que hay ahora.',ALREADY_TODAY:'Hoy ya tienes tu sello',CARD_FULL:'Tu tarjeta está completa: canjea tu corte gratis','Token has expired or is invalid':'El código no es correcto o ha caducado','Email address not authorized':'No se ha podido enviar el correo a esa dirección','email rate limit exceeded':'Se han enviado demasiados correos. Prueba más tarde.','Invalid login credentials':'Correo o contraseña incorrectos'};
const say=(e,ms)=>toast(MESSAGES[e.message]||'No se ha podido completar. Inténtalo de nuevo.',ms);
