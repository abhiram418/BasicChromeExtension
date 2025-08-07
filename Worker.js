const WriterPrompt = "Write a short paragraph from the following text: ";
const GrammerPrompt = "Check the grammar of the following text: ";
const ToolURL = "https://api.languagetoolplus.com/v2/check";


chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "ChangeColor") {

    document.body.style.backgroundColor = message.color;
    const html = document.documentElement;
    html.style.backgroundColor = message.color;
    html.toggleAttribute("dark", (message.color == "#2f2f2f") ? true : false);

    document.querySelectorAll('div, span, aside, section, article, main, header').forEach(el => {
        const bg = getComputedStyle(el).backgroundColor;
        const isTransparent = bg === 'transparent' || bg === 'rgba(0, 0, 0, 0)';
        if (!isTransparent) {
            el.style.backgroundColor = message.color;
        } else {
            el.style.backgroundColor = 'transparent';
        }
        el.style.color = (message.color === "#2f2f2f") ? "white" : "black";
    });


    document.querySelectorAll('a').forEach(a =>{
        a.style.color = "blue";
    });
    document.querySelectorAll('h1, h2, h3, h4, h5, h6, p').forEach(header => {
        header.style.color = (message.color == "#2f2f2f") ? "white" : "black";
    });

  }

  if (message.action == "Typoscan") {
    if (message.element == true) {
      const typoFixBtn = document.getElementById('typo-fix-btn');
      if (typoFixBtn) return;

      let lastSelectedText = "";
      let selectedElement = null;
      document.addEventListener("selectionchange", () => {
        const selection = window.getSelection();
        if (selection.toString() != "") {
          lastSelectedText = selection.toString();
          selectedElement = selection.anchorNode.parentNode;
          if (selectedElement.textContent != lastSelectedText) {
            selectedElement = findDeepestElementWithText(selectedElement, lastSelectedText);
          }
        }
        if (document.activeElement.tagName.toLowerCase() === 'input' || 
          document.activeElement.tagName.toLowerCase() === 'textarea') {
          selectedElement = document.activeElement;
        }
      });

      const btn = document.createElement('div');
      btn.id = "typo-fix-btn";
      btn.style.position = "absolute";
      btn.style.top = "150px";
      btn.style.right = "15px";
      btn.style.zIndex = "9999999";
      btn.style.display = "flex";
      btn.style.alignItems = "center";
      btn.style.padding = "8px 12px";
      btn.style.background = "black"; // changed to black
      btn.style.color = "white";
      btn.style.borderLeft = "4px solid #28a745"; // green left border
      btn.style.borderRadius = "5px";
      btn.style.cursor = "pointer";
      btn.style.boxShadow = "0 2px 6px rgba(0,0,0,0.2)";
      btn.style.maxWidth = "116px";
      btn.style.minWidth = "fit-content";
      btn.style.overflow = "hidden";
      btn.style.whiteSpace = "nowrap";
      btn.style.textOverflow = "ellipsis";
      btn.style.userSelect = "none";
      btn.style.webkitUserSelect = "none";
      btn.style.MozUserSelect = "none";
      btn.style.msUserSelect = "none";

      const robotoLink = document.createElement('link');
      robotoLink.href = 'https://fonts.googleapis.com/css2?family=Roboto&display=swap';
      robotoLink.rel = 'stylesheet';
      document.head.appendChild(robotoLink);
      btn.style.fontFamily = '"Roboto", sans-serif';


      // Clickable text
      const textSpan = document.createElement('span');
      textSpan.textContent = "Correct Text";
      textSpan.style.marginInline = "10px";
      textSpan.style.fontSize = "14px";
      textSpan.style.cursor = "pointer";
      textSpan.style.fontFamily = `"Google Sans", "Helvetica Neue", Helvetica, Arial, sans-serif`;
      textSpan.addEventListener('mouseover', () => {
        textSpan.style.color = '#e5e2e2'; 
      });
      textSpan.addEventListener('mouseout', () => {
        textSpan.style.color = 'white';
      });
      textSpan.onclick = async () => {
        await TypoCheckerInitalize(lastSelectedText, selectedElement, textSpan);
      };

      // Close button (×)
      const closeBtn = document.createElement('span');
      closeBtn.textContent = "×";
      closeBtn.style.marginLeft = "10px";
      closeBtn.style.marginTop = "-1.5px";
      closeBtn.style.fontSize = "16px";
      closeBtn.style.fontWeight = "600";
      closeBtn.style.cursor = "pointer";
      closeBtn.addEventListener('mouseover', () => {
        closeBtn.style.color = 'red'; 
      });
      closeBtn.addEventListener('mouseout', () => {
        closeBtn.style.color = 'white';
      });
      closeBtn.addEventListener( 'click', function (e) {
        e.stopPropagation(); // Prevent triggering other actions
        btn.remove();
      });

      btn.appendChild(textSpan);
      btn.appendChild(closeBtn);

      document.body.appendChild(btn);

    }
    else{
      const typoFixBtn = document.getElementById('typo-fix-btn');
      if (typoFixBtn) {
        typoFixBtn.remove();
      }
    }
  }
});

TypoCheckerInitalize = async (selectedText, selectedElement, textSpan) => {

  if (!selectedText) {
    alert("Please select some text to correct.");
    return;
  }

  let suggestions = await LanguageToolDoYourThing(ToolURL, selectedText);
  let correctedText = await HandleTyposcan(suggestions, selectedText);

  textSpan.textContent = "✓";
  textSpan.style.fontSize = "16px";
  textSpan.style.fontWeight = "600";
  if (selectedElement.tagName.toLowerCase() === 'input' || selectedElement.tagName.toLowerCase() === 'textarea') {
    selectedElement.value = correctedText;
  } else {
    selectedElement.textContent = correctedText;
  }

  lastSelectedText = "";
  setTimeout(() => {
    textSpan.textContent = "Correct Text";
    textSpan.style.fontSize = "14px";
    textSpan.style.fontWeight = "400";
  }, 2000);
}

LanguageToolDoYourThing = async (who, what) => {

  let formData = new URLSearchParams();
  formData.append('language', 'en-US');
  formData.append('text', what);
  formData.append('enabledOnly', 'false');
  
  let responce = await fetch(who, {
    method: 'POST',
    headers: {
      "accept": "application/json",
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: formData
  })

  const data = await responce.json();
  return data;
}

HandleTyposcan = async (suggestions, selectedText) => {
  let text = selectedText;

  suggestions.matches.forEach(suggestion => {

    if(suggestion.shortMessage == "Capitalization"){
      text = text.slice(0, suggestion.offset) + text.charAt(suggestion.offset).toUpperCase() + text.slice(suggestion.offset + 1);
    }

    if(suggestion.shortMessage == "Spelling mistake" && suggestion.replacements.length > 0) {
      const replacement = suggestion.replacements[0].value;
      text = text.slice(0, suggestion.offset) + replacement + text.slice(suggestion.offset + suggestion.length);
    }

  }) 

  return text;
}

function findDeepestElementWithText(parentElement, text) {
    if (!parentElement || !text) {
        return null;
    }

    // Use a TreeWalker to efficiently traverse all nodes in the parent element
    const treeWalker = document.createTreeWalker(parentElement, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, null, false);
    let currentNode = treeWalker.currentNode;

    while (currentNode) {
        if (currentNode.nodeType === Node.TEXT_NODE) {
            // Check if the text node's value matches the selected text
            if (currentNode.textContent.includes(text)) {
                // Return the text node's parent element, which is the most specific element
                return currentNode.parentNode;
            }
        }
        currentNode = treeWalker.nextNode();
    }
    return null;
}