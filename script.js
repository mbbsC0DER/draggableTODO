//Saving and retrieval
function getSaved(e) {
  const saved = localStorage.getItem(e);
  const data = saved ? JSON.parse(saved) : [];
  return data;
}

let pending = getSaved("pending");
let ongoing = getSaved("ongoing");
let finished = getSaved("finished");

function saveWork() {
  localStorage.setItem("pending", JSON.stringify(pending));
  localStorage.setItem("ongoing", JSON.stringify(ongoing));
  localStorage.setItem("finished", JSON.stringify(finished));
}

//Task ke events
const taskCols = document.querySelectorAll(".columns");
let ogTask;
const task = document.querySelector(".task");


//calling dragEvents har ek task-list ke liye
const taskList = document.querySelectorAll(".task-list");
let draggedTaskParent = null ; 

taskList.forEach((i) => {
    i.addEventListener("dragstart", (e) => {
            ogTask = e.target;
            e.target.style.opacity = 0.5;
            draggedTaskParent = i
        });
    i.addEventListener("dragend", (e) => {
            e.target.style.opacity = 1;
        });
        // const deleteBtn = document.querySelector(".delete-btn")
    i.addEventListener( "click" , (e)=>{
        // console.log (e.target.parentElement)
        const deleteBtn = e.target.closest(".delete-btn, .ri-delete-bin-5-fill")
        if(!deleteBtn) return ;
        const taskElem = deleteBtn.closest(".task")
        if(!taskElem) return ;
        let id = taskElem.dataset.id 
        deleteTask(i , id);
        // console.log (i , id)
        })
    dragEvents(i);
});


//har ek task-list ko drop stage banate hue
function dragEvents(thing) {
  const parent = thing.parentElement;
  thing.addEventListener("dragover", (e) => {
    e.preventDefault();
  });
  thing.addEventListener("drop", (e) => {
    e.preventDefault();
    if (e.target.classList.contains("task-list")) {
      parent.style.scale = 1;
      thing.appendChild(ogTask);
    //   console.log (ogTask)
    //   ogTask.parentElement
      sortTask(ogTask , ogTask.parentElement)
      parent.style.border = "2px solid black"
    }
  });
  thing.addEventListener("dragenter", (e) => {
    if (e.target.classList.contains("task-list")) {
      parent.style.scale = 1.03;
      parent.style.border = "4px solid black"
    }
});
thing.addEventListener("dragleave", (e) => {
    if (e.target.classList.contains("task-list")) {
        parent.style.scale = 1;
        parent.style.border = "2px solid black"
    }
  });
}

//function to generate id
function genId(){
    return `${Date.now().toString(36)}-${Math.floor(Math.random() * 1e9).toString(36)}`;
}

//modal logic
const addTask = document.querySelector(".add-task")
const doneBtn = document.querySelector("#add-new-task")
const modal = document.querySelector(".modal")

addTask.addEventListener("click" , ()=>{
    modal.classList.add("active")
})

doneBtn.addEventListener("click" , ()=>{
    let taskTitle = document.querySelector("#taskTitle")
    let taskDesc = document.querySelector("#taskDesc")
    if(taskTitle.value.trim() !== "" && taskDesc.value.trim() !== ""){
        const task = {
            id : genId() ,
            title : taskTitle.value , 
            description : taskDesc.value ,
            status : "pending"
        }
        taskTitle.value = ""
        taskDesc.value = ""
        sortTask(task);
    }
    modal.classList.remove("active")
    renderDisplay()
})

//Sorting of tasks 
function sortTask(tk , tkParent = null) {
    if(typeof tk ==="object" && tk !== null && !(tk instanceof HTMLElement)){
        switch(tk.status){
            case "pending":
                pending.unshift(tk);
             
                break;
            case "ongoing":
                ongoing.unshift(tk);
            
                break;
            case "finished":
                finished.unshift(tk);
                break
            default:
                console.error("Error in sortTask !")
        }
        saveWork()
    }
    else {
      let newArr;
    if (tkParent.classList.contains("pending")) newArr = "pending";
    else if (tkParent.classList.contains("ongoing")) newArr = "ongoing";
    else newArr = "finished";
        let prevArr ;
        if (draggedTaskParent.classList.contains("pending")) prevArr = pending;
        else if (draggedTaskParent.classList.contains("ongoing")) prevArr = ongoing;
        else if (draggedTaskParent.classList.contains("finished")) prevArr = finished;
        else return;

        if(!prevArr) return
        if (prevArr.find(i => i.id === tk.dataset.id)){
            let idx = prevArr.findIndex(i => i.id === tk.dataset.id)
            let taskObj = prevArr.splice(idx, 1)[0];
            taskObj.status = newArr;
            sortTask(taskObj); 
            saveWork();
        }
    }
}

//har ek array of object ko display karega 
function renderTask(arrayObj){
    arrayObj.forEach( (i)=>{
        const statusClass = document.querySelector(`.${i.status}`)
        const div = document.createElement("div")
        div.classList.add("task")
        div.setAttribute("draggable" , "true")
        div.dataset.id = i.id ;
        div.innerHTML = `
                        <h3>${i.title}</h3>
                        <div class="delete-btn"><i class="ri-delete-bin-5-fill"></i></div>
                    `
        statusClass.appendChild(div)
    })
    
}

//delte a task
function deleteTask(containerElem , taskId){
    let arr ;
    if (containerElem.classList.contains("pending")) arr = pending;
    else if (containerElem.classList.contains("ongoing")) arr = ongoing;
    else if (containerElem.classList.contains("finished")) arr = finished;
    else return;
    if (!arr) return ;
    console.log (arr)
    if(arr.find(i => i.id === taskId)){
        let idx = arr.findIndex( i => i.id === taskId) 
        arr.splice(idx , 1);
        saveWork();
        renderDisplay();
    }
 
}

function renderDisplay(){
    document.querySelector(".pending").innerHTML = ""
    document.querySelector(".ongoing").innerHTML = ""
    document.querySelector(".finished").innerHTML = ""
    renderTask(pending)
    renderTask(ongoing)
    renderTask(finished)
}
renderDisplay();