const presets = {"1 different priorities":[["abc.txt",0,15,4],["def.pdf",1,6,7],["ghi.docx",2,9,10],["jkl.ppt",3,5,9],["mno.apk",4,10,1],["pqr.txt",5,4,5],["stu.pdf",6,8,3],["vwx.ppt",7,10,2],["yza.docx",8,7,6],["bcd.pdf",9,20,8]],
"2 same priority":[["abc.txt",0,15,5],["def.pdf",1,6,5],["ghi.doc",2,19,8],["jkl.ppt",3,5,7],["mno.apk",4,10,6],["pqr.txt",5,4,7],["stu.pdf",6,8,5],["vwx.ppt",7,20,4],["yza.doc",8,7,3],["bcd.pdf",9,20,1]],
"3 different burst time":[["abc.txt",0,10,4],["def.pdf",1,5,7],["ghi.doc",3,8,10],["jkl.ppt",4,6,8],["mno.apk",5,11,9],["pqr.txt",6,15,6],["stu.pdf",2,7,1],["vwx.ppt",7,4,3],["yza.doc",8,9,2],["bcd.pdf",9,2,5]],
"4 same burst time":[["abc.txt",0,10,4],["def.pdf",1,10,7],["ghi.doc",2,8,1],["jkl.ppt",3,6,10],["mno.apk",4,8,8],["pqr.txt",5,10,9],["stu.pdf",6,9,6],["vwx.ppt",7,9,3],["yza.doc",8,10,2],["bcd.pdf",9,8,5]],
"5 same arrival time":[["abc.txt",0,10,4],["def.pdf",0,9,7],["ghi.doc",0,8,1],["jkl.ppt",0,15,10],["mno.apk",0,5,5],["pqr.txt",0,4,6],["stu.pdf",0,7,9],["vwx.ppt",0,2,8],["yza.doc",0,13,2],["bcd.pdf",0,9,3]],
"6 idle cpu":[["a",0,2,1],["b",10,3,1]],
"7 level2 before late arrival":[["a",0,10,5],["b",1,2,1],["c",20,2,3]],
"8 any order and priority":[["a",5,3,2],["b",2,4,1000],["c",3,2,999]],
"9 long workload":[["a",0,5000,5],["b",1,5000,4],["c",2,2,1]]}
