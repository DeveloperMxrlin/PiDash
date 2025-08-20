const url = process.env.NODE_ENV === 'production' ? '/api' : '';

export async function getHardware(){
  const res = await fetch(`${url}/sysinfo/hardware`, {
    credentials: "include",  // wichtig, damit Cookie mitgesendet wird
  });
  if (!res.ok) throw new Error("Error loading hardware data");
  return res.json();
} 

export async function getSystem(){
  const res = await fetch(`${url}/sysinfo/system`, {
    credentials: "include",  // wichtig, damit Cookie mitgesendet wird
  });
  if (!res.ok) throw new Error("Error loading system data");
  return res.json();
} 

export async function getPower(){
  const res = await fetch(`${url}/sysinfo/power`, {
    credentials: "include",  // wichtig, damit Cookie mitgesendet wird
  });
  if (!res.ok) throw new Error("Error loading power data");
  return res.json();
} 