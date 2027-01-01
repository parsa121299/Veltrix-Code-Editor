export const starterFiles = [
  {name:"welcome.ts",value:'// Welcome to VELTRIX Next\n// Your new code workbench.\n\nconst workspace = {\n  name: "VELTRIX",\n  engine: "Monaco Editor",\n  mode: "offline-ready"\n};\n\nconsole.log("Hello, developer!");\n'},
  {name:"index.html",value:'<!doctype html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <title>My project</title>\n</head>\n<body>\n  <h1>Hello from VELTRIX</h1>\n</body>\n</html>\n'},
  {name:"styles.css",value:'body {\n  font-family: system-ui, sans-serif;\n  background: #101827;\n  color: #f8fafc;\n}\n'}
];

export function languageFor(name:string):string{const ext=name.toLowerCase().split(".").pop()||"";const map:Record<string,string>={ts:"typescript",tsx:"typescript",js:"javascript",jsx:"javascript",html:"html",htm:"html",css:"css",json:"json",py:"python",c:"c",h:"c",cpp:"cpp",cc:"cpp",cxx:"cpp",hpp:"cpp",md:"markdown",sql:"sql",xml:"xml",yaml:"yaml",yml:"yaml",sh:"shell",java:"java",go:"go",rs:"rust"};return map[ext]||"plaintext"}
export function fileGlyph(name:string):string{const ext=name.toLowerCase().split(".").pop()||"";const map:Record<string,string>={ts:"TS",tsx:"TS",js:"JS",jsx:"JS",html:"5",htm:"5",css:"#",json:"{}",py:"Py",cpp:"C+",c:"C",md:"M",sql:"DB"};return map[ext]||"·"}
