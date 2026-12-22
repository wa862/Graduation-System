export async function api(path,token,body) {
  const res=await fetch((import.meta.env.VITE_API_URL||'http://localhost:3000/api')+path,{
    method:body?'POST':'GET',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},
    body:body?JSON.stringify(body):undefined
  })
  const data=await res.json()
  if(!res.ok) throw Object.assign(new Error(data.message||'请求失败，请刷新后重试'),{status:res.status})
  return data
}
