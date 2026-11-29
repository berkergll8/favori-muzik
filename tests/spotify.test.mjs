import test from 'node:test';
import assert from 'node:assert/strict';
import {artistId,parseSong,parseListeners} from '../lib/spotify-public.mjs';
const id='5AboYJAlMb9FGadTTDKRoN';
test('sanatçı adı tam eşleşir, benzer sanatçı seçilmez',()=>{const html=`<a href="artist/${id}_songs.html">Ebru Gündeş</a>`;assert.equal(artistId(html,'Ebru Gündeş'),id);assert.equal(artistId(html,'Ebru'),null);});
test('şarkı toplamı ve günlük sayı ayrılır, aynı adlı sürümler açıklanır',()=>{const row=n=>`<tr><td><a href="https://open.spotify.com/track/01BIEhvSOowecScRovMFll">Beyaz</a></td><td>${n}</td><td>10</td></tr>`;const song=parseSong(row('1,000')+row('50'),'Beyaz');assert.equal(song.plays,1000);assert.equal(song.daily,10);assert.equal(song.versions,2);assert.equal(parseSong(row('1,000'),'Bembeyaz'),null);});
test('dinleyici sayısı sanatçının aylık dinleyici sütunundan alınır',()=>{assert.equal(parseListeners(`<tr><td>1</td><td><a href="artist/${id}_songs.html">Ebru</a></td><td>6,719,512</td><td>25,652</td></tr>`,id),6719512);assert.equal(parseListeners('',id),null);});
