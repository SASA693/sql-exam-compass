importScripts('sql-wasm.js');
let SQL, base;
const ready=(async()=>{
 SQL=await initSqlJs({locateFile:f=>f});
 const db=new SQL.Database();
 db.run(await (await fetch('data.sql')).text());
 db.run(`PRAGMA foreign_keys=ON;
 CREATE TABLE Departments(DeptID INTEGER PRIMARY KEY, DeptName NVARCHAR(50) NOT NULL UNIQUE, Building NVARCHAR(30) DEFAULT 'Building A');
 CREATE TABLE Students(StudentID INTEGER PRIMARY KEY, FirstName NVARCHAR(30) NOT NULL, LastName NVARCHAR(30) NOT NULL, Email VARCHAR(60) UNIQUE, Age INTEGER CHECK(Age BETWEEN 16 AND 60), City NVARCHAR(30) DEFAULT 'Alexandria', DeptID INTEGER REFERENCES Departments(DeptID));
 CREATE TABLE Courses(CourseID INTEGER PRIMARY KEY, CourseName NVARCHAR(50) NOT NULL, Credits INTEGER CHECK(Credits BETWEEN 1 AND 6), DeptID INTEGER NOT NULL REFERENCES Departments(DeptID));
 CREATE TABLE Enrollment(StudentID INTEGER REFERENCES Students(StudentID), CourseID INTEGER REFERENCES Courses(CourseID), Grade REAL CHECK(Grade BETWEEN 0 AND 100), PRIMARY KEY(StudentID,CourseID));
 INSERT INTO Departments VALUES(1,'Computer Science','Building A'),(2,'Information Systems','Building B'),(3,'Artificial Intelligence','Building C'),(4,'Mathematics','Building A');
 INSERT INTO Students VALUES(101,'Ahmed','Ali','ahmed@uni.edu',20,'Alexandria',1),(102,'Mona','Hassan','mona@uni.edu',21,'Cairo',1),(103,'Omar','Samy','omar@uni.edu',19,'Alexandria',2),(104,'Sara','Adel','sara@uni.edu',22,'Giza',3),(105,'Youssef','Nabil','youssef@uni.edu',20,'Cairo',2),(106,'Nour','Khaled','nour@uni.edu',23,'Alexandria',NULL);
 INSERT INTO Courses VALUES(201,'Database',3,1),(202,'Networks',3,2),(203,'Machine Learning',4,3),(204,'Programming',3,1),(205,'Statistics',2,4);
 INSERT INTO Enrollment VALUES(101,201,90),(101,204,85),(102,201,75),(102,202,NULL),(103,202,60),(104,203,95),(105,201,50),(105,204,70);`);
 base=db.export(); db.close();
})();
function translate(s){
 s=s.replace(/\bN'((?:''|[^'])*)'/gi,"'$1'");
 s=s.replace(/\bISNULL\s*\(/gi,'IFNULL(').replace(/\bGETDATE\s*\(\s*\)/gi,"datetime('now')");
 return s.replace(/\bSELECT\s+(DISTINCT\s+)?TOP\s*\(?\s*(\d+)\s*\)?\s+([^;]+)(;|$)/gi,(_,d,n,body,end)=>'SELECT '+(d||'')+body+' LIMIT '+n+end);
}
function run(sql){
 const db=new SQL.Database(base);
 try{db.run('PRAGMA foreign_keys=ON');return db.exec(translate(sql));}finally{db.close();}
}
function normalize(results,ordered){
 const rows=results.length?results[results.length-1].values:[];
 const values=rows.map(r=>JSON.stringify(r.map(v=>typeof v==='number'?Math.round(v*1e6)/1e6:v)));
 return JSON.stringify(ordered?values:values.sort());
}
onmessage=async({data})=>{
 try{
  await ready;
  if(data.type==='ready'){postMessage({id:data.id,ok:true});return;}
  if(data.type==='lab'){
   const db=new SQL.Database();
   try{
    db.run('PRAGMA foreign_keys=ON');
    const sql=translate(data.sql.replace(/^\s*(?:GO|CREATE\s+DATABASE\s+\w+|USE\s+\w+)\s*;?\s*$/gim,''));
    const results=db.exec(sql);
    const names=db.exec("SELECT name FROM sqlite_master WHERE type='table'")[0]?.values.flat()||[];
    const checks=['Departments','Students','Courses'].map(n=>({label:'جدول '+n,ok:names.some(x=>x.toLowerCase()===n.toLowerCase())}));
    for(const n of ['Departments','Students','Courses']){
     const info=db.exec('PRAGMA table_info('+n+')')[0]?.values||[];
     checks.push({label:'مفتاح أساسي في '+n,ok:info.some(r=>r[5]>0)});
    }
    for(const n of ['Students','Courses']){
     const fk=db.exec('PRAGMA foreign_key_list('+n+')')[0]?.values||[];
     checks.push({label:'ربط '+n+' بـ Departments',ok:fk.some(r=>String(r[2]).toLowerCase()==='departments')});
    }
    postMessage({id:data.id,checks,results:results.map(r=>({columns:r.columns,values:r.values.slice(0,200)}))});
   }finally{db.close();}
   return;
  }
  const results=run(data.sql);
  let correct;
  if(data.answer){const expected=run(data.answer);correct=normalize(results,!!data.ordered)===normalize(expected,!!data.ordered);}
  postMessage({id:data.id,results:results.map(r=>({columns:r.columns,values:r.values.slice(0,200)})),correct});
 }catch(e){postMessage({id:data.id,error:e.message||String(e)});}
};
