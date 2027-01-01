(() => {
  "use strict";
  const init = () => {
    const api = window.VELTRIX;
    if (!api || !api.editor) { window.addEventListener("veltrix:ready", init, { once: true }); return; }
    if (document.getElementById("vxCppProject")) return;
    const host = document.querySelector(".top-actions");
    const button = document.createElement("button");
    button.id = "vxCppProject"; button.type = "button"; button.className = "tool-button";
    button.textContent = "⚡ C++ Project"; button.title = "Create a coordinated C++ / Makefile / VS Code starter workspace";
    host.append(button);
    const templates = [
      ["main.cpp", '#include <iostream>\n#include <string>\n\nint main() {\n    const std::string message = "Hello from VELTRIX C++!";\n    std::cout << message << \'\\n\';\n    return 0;\n}\n'],
      ["Makefile", 'CXX ?= g++\nCXXFLAGS ?= -std=c++17 -Wall -Wextra -O2\nTARGET := app\nSOURCES := main.cpp\n\n.PHONY: all run clean\nall: $(TARGET)\n\n$(TARGET): $(SOURCES)\n\t$(CXX) $(CXXFLAGS) $(SOURCES) -o $(TARGET)\n\nrun: $(TARGET)\n\t./$(TARGET)\n\nclean:\n\t$(RM) $(TARGET) $(TARGET).exe\n'],
      [".velcode/tasks.json", JSON.stringify({version:"2.0.0",tasks:[{label:"C++: build active file",type:"shell",command:"g++",args:["-std=c++17","-Wall","-Wextra","-g","${file}","-o","${fileDirname}/${fileBasenameNoExtension}"],options:{cwd:"${fileDirname}"},problemMatcher:["$gcc"],group:{kind:"build",isDefault:true}},{label:"Make: build project",type:"shell",command:"make",args:["all"],options:{cwd:"${workspaceFolder}"},problemMatcher:["$gcc"],group:"build"},{label:"Make: clean",type:"shell",command:"make",args:["clean"],options:{cwd:"${workspaceFolder}"},problemMatcher:[]}]},null,2)+"\n"],
      [".velcode/launch.json", JSON.stringify({version:"0.2.0",configurations:[{name:"C++: Launch (GDB)",type:"cppdbg",request:"launch",program:"${fileDirname}/${fileBasenameNoExtension}",args:[],stopAtEntry:false,cwd:"${fileDirname}",environment:[],externalConsole:false,MIMode:"gdb",miDebuggerPath:"gdb",preLaunchTask:"C++: build active file"}]},null,2)+"\n"],
      [".velcode/c_cpp_properties.json", JSON.stringify({configurations:[{name:"Default",includePath:["${workspaceFolder}/**"],defines:[],compilerPath:"g++",cStandard:"c17",cppStandard:"c++17",intelliSenseMode:"gcc-x64"}],version:4},null,2)+"\n"],
      [".velcode/extensions.json", JSON.stringify({recommendations:["ms-vscode.cpptools","ms-vscode.makefile-tools","ms-vscode.cmake-tools","llvm-vs-code-extensions.vscode-clangd"]},null,2)+"\n"],
      ["README-C++.md", "VELTRIX C++ Starter\n\nInstall GCC/MinGW-w64 and GNU Make. Open this folder in VS Code and install the recommended extensions. Run make to build, make run to launch, and make clean to remove build output.\n\nThe browser editor provides syntax highlighting and project templates; compiling and debugging require a local compiler and debugger.\n"]
    ];
    button.addEventListener("click", () => {
      if (api.models.length > 1 && !confirm("Add the C++ starter files to the current workspace? Existing files will stay open.")) return;
      for (const [name, value] of templates) api.createFile(name, value);
      api.notify("C++ starter workspace created — save the files to a folder");
    });
  };
  init();
})();
