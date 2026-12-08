//Where each role lands after login
export const homeFor = (role)=>(role=="ADMIN"?"/admin":"/dashboard");
