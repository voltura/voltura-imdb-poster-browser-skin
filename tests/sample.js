// A small, fixed selection of public credits for previewing the real shared UI without an IMDb session.
// Scores are examples captured in December 2026. Never distributed in the extension.
const samples=[
['0110413','Léon: The Professional',1994,8.5,'wd','MV5BNGRkYTNhOWQtYmI0Ni00MjZhLWJmMzAtMTA2Mjg4NGNiNDU0XkEyXkFqcGc@'],
['0936501','Taken',2008,7.7,'wp','MV5BYTAxNTY2NjMtYjk5Yy00Nzg4LTkyMmItYmMzMDM2OWQ1ZGQ3XkEyXkFqcGc@',59,'taken'],
['0119116','The Fifth Element',1997,7.6,'wd','MV5BODU4ZTE5MWYtNmY2MC00NDkyLTk0NDgtNTk5YjgzMzc4NmQwXkEyXkFqcGc@',71,'fifth_element'],
['0095250','The Big Blue',1988,7.5,'awpd','MV5BOWUyYThiMjctNWZiZS00YzkwLTg0MmQtYmJiZGQxOGQyYzJkXkEyXkFqcGc@',63,'the_big_blue_1988'],
['0100263','La Femme Nikita',1990,7.2,'wpd','MV5BMDgyZjNhNGYtYjNhZC00YTEyLTljYzgtZDM1MTk5ZTI5ODBkXkEyXkFqcGc@',89,'la_femme_nikita'],
['0473753','Angel-A',2005,7.1,'wpd','MV5BZDRkY2FiM2UtNzA5OS00NGQ3LTk2NjktZjE1MTIzMDE5YjgzXkEyXkFqcGc@'],
['0414852','District B13',2004,7.1,'wp','MV5BMjk4MGJlN2YtZGNiZi00ZWNhLWJiNzgtMGE1MzQyNTJlMDIyXkEyXkFqcGc@',81,'district_b13'],
['0342258','Unleashed',2005,7,'wp','MV5BMTgwNjIyNTczMF5BMl5BanBnXkFtZTcwODI5MDkyMQ@@',67,'danny_the_dog'],
['1802197','The Lady',2011,7,'d','MV5BMTg3NTc3NzMzOF5BMl5BanBnXkFtZTcwMzI4NjkyNw@@'],
['0152930','Taxi',1998,7,'wp','MV5BZTlkM2EzOTAtMTgzZi00NDEyLWJjOGItYWJiYTE2NmRlODMwXkEyXkFqcGc@'],
['17009348','DogMan',2023,6.8,'wd','MV5BNzJhZjg3MTctMGViNC00MmExLTk4MWEtODA4ZGJlMjQ2ZGRmXkEyXkFqcGc@',58,'dogman_2023'],
['0293662','The Transporter',2002,6.8,'wp','MV5BMTk2NDc2MDAxN15BMl5BanBnXkFtZTYwNDc1NDY2',52,'transporter'],
['7456310','Anna',2019,6.7,'wpd','MV5BZGZmMGE3MGQtZGMzNC00NDJhLWExNzMtYmI2YjkwZWZhMTJmXkEyXkFqcGc@',33,'anna_2019'],
['2239822','Valerian and the City of a Thousand Planets',2017,6.4,'wpd','MV5BMTkxMDAxNDUyNV5BMl5BanBnXkFtZTgwOTc3MzcxMjI@',47,'valerian_and_the_city_of_a_thousand_planets'],
['2872732','Lucy',2014,6.4,'wd','MV5BODcxMzY3ODY1NF5BMl5BanBnXkFtZTgwNzg1NDY4MTE@',67,'lucy_2014'],
['2404311','The Family',2013,6.3,'wd','MV5BMjE2MzI0MzkyNV5BMl5BanBnXkFtZTcwMjQ2MDM2OQ@@',28,'the_family_2013'],
['31434030','Dracula',2025,6.2,'wd','MV5BY2IyZTVkOWMtOTJjZS00NzM2LWFmYTgtM2NlMjhkY2E5NWZjXkEyXkFqcGc@',54,'dracula_2025_2'],
['9833646','Cara Delevingne: I Feel Everything',2017,6,'d','MV5BYzNhMWNjNTUtOWFiOC00ZWJkLTg2YmYtZWM5MTc1MWNjNTA4XkEyXkFqcGc@']
];
const credits={actor:[],writer:[],producer:[],director:[]},cache=new Map();
const trailers={'0110413':'vi2744254745','17009348':'vi96126489','31434030':'vi2645216025'};
for(const [id,title,year,rating,keys,poster,score,slug] of samples) {
  const type=id==='9833646'?'musicVideo':'movie';
  const url='https://m.media-amazon.com/images/M/'+poster+'._V1_.jpg';
  for(const key of keys) {
    const group=Object.keys(credits).find(name=>name.startsWith(key));
    const roles=key==='a'?['Blond Diver']:key==='w'&&id==='0119116'?['screenplay','story']:[];
    credits[group].push({node:{title:{id:'tt'+id,titleText:{text:title},releaseYear:{year},titleType:{id:type,text:type==='movie'?'Movie':'Music Video'},
      latestTrailer:trailers[id]?{id:trailers[id]}:null,
      ratingsSummary:{aggregateRating:rating},primaryImage:{url}},creditedRoles:{edges:roles.map(text=>({node:{text}}))}}});
  }
  cache.set('rt:tt'+id,{key:[title,year,type].join(':'),expires:Date.now()+86400000,score:score??null,
    url:'https://www.rottentomatoes.com/'+(slug?'m/'+slug:'search?search='+encodeURIComponent(title))});
}
window.GM_getValue=(key,fallback)=>cache.get(key)??fallback;
window.GM_setValue=(key,value)=>cache.set(key,value);
const edges=Object.entries(credits).map(([groupingId,edges])=>({node:{grouping:{groupingId},credits:{edges}}}));
document.getElementById('__NEXT_DATA__').textContent=JSON.stringify({props:{pageProps:{aboveTheFold:{nameText:{text:'Luc Besson'}},mainColumnData:{released:{edges}}}}});
