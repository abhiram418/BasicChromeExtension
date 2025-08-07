document.addEventListener('DOMContentLoaded', async () => {
    const themeButton = document.getElementById('theme');
    // const grammerButton = document.getElementById('grammer');
    const TypoScanButton = document.getElementById('Typoscan');
   
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {

        chrome.storage.local.get('typoscan_' + tabs[0].id, (result) => {
            TypoScanButton.checked = result['typoscan_' + tabs[0].id] || false;
            if (TypoScanButton.checked) {
                TypoButtonActivated(TypoScanButton);
            }
        });

    });


    themeButton.addEventListener('change', async (event)=>{
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            chrome.tabs.sendMessage(tabs[0].id, { action: "ChangeColor", color: themeButton.checked ? "#2f2f2f" : "floralwhite" });
            chrome.storage.local.set({ ['theme_' + tabs[0].id]: event.target.checked });
        });
    })

    // grammerButton.addEventListener('change', async ()=>{
    //     chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    //         chrome.tabs.sendMessage(tabs[0].id, { action: "Grammer"});
    //     });
    // })

    TypoScanButton.addEventListener('change', async ()=>{
        await TypoButtonActivated(TypoScanButton);
    })

    
});


TypoButtonActivated = async (TypoScanButton) => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        chrome.tabs.sendMessage(tabs[0].id, { action: "Typoscan", element: TypoScanButton.checked });
        chrome.storage.local.set({ ['typoscan_' + tabs[0].id]: TypoScanButton.checked });
    });
}