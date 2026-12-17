
/* ========================================
   道具資料庫
======================================== */

const items = {

    keyB: {
        name: "黑色鑰匙",
        description: "一把黑色的鑰匙。"
    },

    keyR: {
        name: "紅色鑰匙",
        description: "一把紅色的鑰匙。"
    },

    card: {
        name: "學生證",
        image: "images/card.jpg",
        description: "不知道誰掉的，也許有用。"
    },

    glasses: {
        name: "護目鏡",
        description: "被遺忘在教室的護目鏡。"
    },

    clothes: {
        name: "白袍",
        description: "好像可以偽裝成實驗袍。"
    },

    what: {
        name:"？？？",
        description: "好像是護身符的東西。"
    }

};



/* ========================================
   道具持有紀錄
======================================== */

let inventory = JSON.parse(
    localStorage.getItem("inventory")
) || [];


/* ========================================
   儲存道具
======================================== */

function saveInventory() {

    localStorage.setItem(
        "inventory",
        JSON.stringify(inventory)
    );

}


/* ========================================
   檢查是否持有道具
======================================== */

function hasItem(itemID) {

    return inventory.includes(itemID);

}


/* ========================================
   取得道具
======================================== */

function getItem(itemID) {

    console.log("getItem 有被呼叫！", itemID);

    // 確認道具是否存在
    if (!items[itemID]) {
        console.error("找不到道具：" + itemID);
        return;
    }

    // 已經取得過
    if (hasItem(itemID)) {

        showGamePopup(
            "已經取得過道具：" + itemID
        );

        return;
    }

    // 加入持有紀錄
    inventory.push(itemID);

    saveInventory();

    // 顯示獲得道具彈窗
    showItemPopup(itemID);

}


/* ========================================
   檢查道具並跳轉頁面
======================================== */

function checkItem(itemIDs, truePage, falsePage) {

    if (itemIDs.every(itemID => hasItem(itemID))) {

        changePage(truePage);

    } else {

        changePage(falsePage)

    }

}


/* ========================================
   顯示獲得道具彈窗
======================================== */

function showItemPopup(itemID) {
    
    let item = items[itemID];

    let popup = document.querySelector(".popup");

    popup.style.backgroundColor = "#000000";
    popup.style.color = "#aaaaaa";

    let content = document.getElementById("popupContent");

    // 判斷有沒有圖片
    let imageHTML = "";

    if (item.image) {
        imageHTML = `
            <img src="${item.image}"
                 alt="${item.name}"
                 style="width: 150px; display: block; margin: 15px auto;">
        `;
    }

    content.innerHTML = `
        <h2>獲得道具！</h2>

        ${imageHTML}

        <h3>${item.name}</h3>

        <p>${item.description}</p>
    `;

    document.getElementById("popupOverlay").style.display = "flex";

}


/* ========================================
   一般提示彈窗
======================================== */

function showGamePopup(message) {

    let content = document.getElementById("popupContent");

    content.textContent = message;

    document.getElementById("popupOverlay").style.display = "flex";

}

/* ========================================
   重置道具紀錄
======================================== */

function resetInventory() {

    inventory = [];

    localStorage.setItem(
        "inventory",
        JSON.stringify(inventory)
    );

}
