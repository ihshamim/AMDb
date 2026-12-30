// Optional private TMDB gateway. Bind LIMITER and TMDB_TOKEN outside the repository.
export default {
  async fetch(request,env){
    const origin='https://ihshamim.github.io'
    const url=new URL(request.url)
    if(request.method!=='GET'||request.headers.get('Origin')!==origin||
      !/^\/(trending\/movie\/day|movie\/(popular|now_playing|top_rated|\d+)|search\/movie)$/.test(url.pathname))
      return new Response(null,{status:403})
    const headers={'Access-Control-Allow-Origin':origin,'Content-Type':'application/json'}
    if(!env.TMDB_TOKEN||!env.LIMITER)return new Response(null,{headers,status:503})
    const {success}=await env.LIMITER.limit({key:request.headers.get('CF-Connecting-IP')||'unknown'})
    if(!success)return new Response(null,{headers,status:429})
    const target=new URL('https://api.themoviedb.org/3'+url.pathname)
    const page=Number(url.searchParams.get('page')||1)
    if(!Number.isInteger(page)||page<1||page>500)return new Response(null,{headers,status:400})
    if(/^\/movie\/\d+$/.test(url.pathname))target.searchParams.set('append_to_response','videos,credits')
    else target.searchParams.set('page',page)
    if(url.pathname==='/search/movie')target.searchParams.set('query',(url.searchParams.get('query')||'').slice(0,200))
    const res=await fetch(target,{redirect:'error',headers:{Authorization:'Bearer '+env.TMDB_TOKEN}})
    return new Response(res.body,{headers,status:res.status})
  }
}
