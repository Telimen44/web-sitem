import { createLearner, type Learner } from "./learning.ts"
const dbName="sayi-kasabasi"
let db:IDBDatabase
let tail=Promise.resolve()
export async function initialize(){
  db=await new Promise<IDBDatabase>((resolve,reject)=>{
    const req=indexedDB.open(dbName,1)
    req.onupgradeneeded=()=>req.result.createObjectStore("profiles",{keyPath:"id"})
    req.onerror=()=>reject(req.error);req.onsuccess=()=>resolve(req.result)
  })
}
export function save(profile:Learner){
  const snapshot=structuredClone(profile)
  const operation=tail.then(()=>new Promise<void>((resolve,reject)=>{
    const tx=db.transaction("profiles","readwrite")
    tx.objectStore("profiles").put(snapshot);tx.oncomplete=()=>resolve();tx.onabort=tx.onerror=()=>reject(tx.error)
  }))
  tail=operation.catch(()=>{});return operation
}
export async function list():Promise<Learner[]>{
  await tail
  return new Promise((resolve,reject)=>{
    const req=db.transaction("profiles").objectStore("profiles").getAll()
    req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)
  })
}
export function newProfile(alias:string){return createLearner(crypto.randomUUID(),alias||"Kasaba yardımcısı",crypto.getRandomValues(new Uint32Array(1))[0])}

