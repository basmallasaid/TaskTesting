import { http, HttpResponse } from "msw";
import { setupServer } from 'msw/node'

let handlers=[
    http.get("http://localhost:3000/heroes",()=>{
        return HttpResponse.json([
            {id:1,name:"superman",strength:12},
            {id:2,name:"batman",strength:8}],{status:200})})
]

export let server=setupServer(...handlers)