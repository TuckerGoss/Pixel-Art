
function Space(hasmine)
{
    this.mine = hasmine; //does this space have a mine?
    this.numMine = -1; //number of mines in adjacent spaces defaults to -1 while still creating the board
    this.flag = false; //does this space have a flag?
}

let isSaved = true; //Stores whether the board has been saved or not should be set false anytime board is updated and true anytime saveBoard or loadBoard is used
let saveData = localStorage.getItem("list");
console.log(saveData);
const dropDown = document.getElementById("project");
const board = document.getElementById("board");
if(saveData != null)
{
    dropDown.innerHTML = saveData;
    console.log(dropDown.innerHTML);
    removeDuplicate();
}


board.addEventListener("click", e =>
// this function runs whenever a square is left-clicked 
//sets the css class of the square to the next value in the "color" array
{
    const btn = e.target.closest("button");
    if(btn != null && btn.parentElement.parentElement === board) //the button one of the squares in the board
    {
       btn.className = nextColor(btn.className);
       isSaved = false;
    }
});

board.addEventListener("contextmenu", e =>
//this function runs whenever a square is right-clicked
//sets the css class of the square to the previous value in the "color" array
{
    const btn = e.target.closest("button");
    if(btn != null &&btn.parentElement.parentElement === board) //the button is one of the squares in the board
    {
       e.preventDefault();//prevents the normal menu that shows up when you right click from appearing
       btn.className = previousColor(btn.className);
       isSaved = false;
    }
});

dropDown.addEventListener("change", e=>
//this function runs whenever the drop down menu is changed
//if the value selected is a preexisting project then settings i.e. Name, Rows, Columns disappears
//if the value selected is "New" or "Project" then settings will reappear if they are not already visable
{
    const project = dropDown.value;// The option from the dropDown menu that has been clicked
    let options = document.getElementById("settings");
    if(project != null &&(project != "" &&project != "New"))
    {
    //a prexisting project has been selected
    options.className = "hidden";
        if(isSaved ==true || confirm("Board is Not Saved do you want to continue?"))
            //confirm does not seem to work in the web page preview in vscode however it does seem to work in chrome
        {
            loadBoard(project);
        }
        else
        {
            for(let i = 0; i<dropDown.length; i++)
            {
                if(dropDown.children[i].value == board.dataset.title)
                {
                    dropDown.selectedIndex = i;//sets the slected item in the drop down back to the currnet project
                    break;
                }
            }
        }
    }
    else
    {
        options.className = "settings";
    }
});


let spaces =null;//This will be a 2d array that holds the information for each space
function createBoard( numRow, numCol, name)
{
    let checkName = findName(name);
    if((checkName ==-1 ||confirm(`This will overwrite ${name} do you want to proceed`))&& (isSaved ==true||(dropDown.selectedIndex !=checkName && confirm("Board is not saved, do you want continue?"))))
        //checks if name already exists, if it does then asks if the user wants to overwrite it, then if Board has a different project and that project is not saved it asks the user if they want to continue
        //should not care if board is saved if the project being overwriten is the same one that has not been saved 
    {
        clearBoard();
        document.getElementById("settings").className = "hidden";
        console.log("clearBoard finished")
        spaces = new Array(Number(numRow));
        spaces.fill(new Array(Number(numCol)));
        //console.log(spaces[0]);
        board.dataset.title =name;

        for( let row = 0; row <numRow; row++)
        {

            let r = document.createElement("div");
            board.appendChild(r);
            for(let col = 0; col<numCol; col++)
            {
                //console.log(`spaces[${row}][${col}]`)
                spaces[row][col] = new Space(false);
                //console.log(`spaces[${row}][${col}]`)
                let square = document.createElement("button");
                square.dataset.row = row;
                square.dataset.col = col;
                square.className = "White";
                r.appendChild(square);
            }
        }
        updateDropDown(name, checkName);
        saveBoard();
    }
}

function clearBoard()
{
    board.innerHTML = null;
    spaces = null;
}

function updateDropDown(name, checkName = findName(name))
//updates dropDown to add name to the list
// name is the name of the entry you want to add
//checkName should store the index of name or -1 if name is not in dropDown
//there should not be 2 entries with the same name in dropDown
//uses findName as a helper function
{

    if(checkName != -1)// checks if name is already in the drop down menu
    {
        dropDown.SelectedIndex =checkName;
    }
    //name does not already exist in dropDown
    let title = document.createElement("option");
    title.textContent =name;
    title.value = name;
    dropDown.add(title);
    dropDown.selectedIndex = dropDown.length-1;
}

function findName(name)
//Checks if name is in the dropDown menu
//returns the index of name if it is in the dropDown menu
// returns -1 if name is not in the dropDown menu
{
    for(let i = 0;i<dropDown.length; i++)
    {
        if(dropDown.children[i].value ==name)// checks if name is already in the drop down menu
        {
            return i;
        }
    }
    return -1;
}

function saveBoard()
{
    saveData = dropDown.innerHTML;
    let boardData = board.innerHTML;//whats currently on the board
    localStorage.setItem("list",saveData);//This saves the list projects from the drop down menu
    localStorage.setItem(`${board.dataset.title}.data`,boardData); //If a project is titled "dog" for example then board data will be stored in a string called dog.data
    isSaved = true;
}

function loadBoard(title)
{
    let boardData =localStorage.getItem(`${title}.data`);
    if (boardData ==null)
    {
        console.log("Could not load board");
    }
    else
    {
        board.innerHTML = boardData;
        board.dataset.title =title;
        isSaved = true;
    }
}

function deleteBoard()
{
    let title = board.dataset.title;
    if(title != null &&confirm(`Are you sure you want to delete ${title}?`))
    {
        dropDown.remove(findName(title));
        saveData = dropDown.innerHTML;
        localStorage.setItem("list",saveData);
        localStorage.removeItem(`${title}.data`);
        clearBoard();
        dropDown.slectedIndex = 1;//sets dropDown to new
    }

}

function removeDuplicate()
//removes all duplicates from the dropDown menu
//primarily used for debugging
{
    for(let i = 0; i <dropDown.length; i++)
    {
        for(let i2 = i+1; i2<dropDown.length; i2++)
        {
            //console.log(`i:${i}, i2:${i2}`);
            if(dropDown.children[i].value == dropDown.children[i2].value && i !=i2)
            {
                console.log(`removed ${dropDown.children[i2].value} at ${i2} i:${i}`);
                dropDown.remove(i2);
            }
        }
    }
}


const color = ["White","Red","Orange","Yellow","Green","Blue","Indigo","Violet","Black"];// This is a list of class names in Style.css
function nextColor(current) // current must be in color
//This takes the value in current and returns the next string in the array above, if current is at the end of the array then it returns the color at the being of the array
{
    for(let i =0; i<color.length-1; i++)
    {
        if(current == color[i])
        {
            return color[++i];//returns the next color
        }
    }
    //currnet is black (or whatever color is at the end of color)
    return color[0];// this returns white
}

function previousColor(current) // current must be in color
//This takes the value in current and returns the previous string in the array above, if current is at the being of the array, then it returns the color at the end of the array
{
    for(let i =color.length-1; i>0; i--)
    {
        if(current == color[i])
        {
            return color[--i];//returns the next color
        }
    }
    //currnet is white (or whatever color is at the beginning of color)
    return color[color.length-1];//this returns black
} 
