import {test} from 'node:test';
import assert from 'node:assert/strict';
import {isSameOrigin} from '../lib/request-origin.mjs';
const req=(origin,host)=>new Request('http://internal:3000/api/entry',{headers:{origin,host}});
test('Vercel HTTPS sonlandırması gerçek aynı kökenli isteği reddetmez',()=>assert.equal(isSameOrigin(req('https://favori.vercel.app','favori.vercel.app'),true),true));
test('başka kökenden, eksik origin ile veya üretimde HTTP ile kayıt gönderilemez',()=>{
 assert.equal(isSameOrigin(req('https://evil.test','favori.vercel.app'),true),false);
 assert.equal(isSameOrigin(req('','favori.vercel.app'),true),false);
 assert.equal(isSameOrigin(req('http://favori.vercel.app','favori.vercel.app'),true),false);
});
test('yerel HTTP yalnızca yerel geliştirmede kullanılabilir',()=>{
 assert.equal(isSameOrigin(req('http://localhost:3000','localhost:3000')),true);
 assert.equal(isSameOrigin(req('http://localhost:3000','localhost:3000'),true),false);
});
