var bookDataFromLocalStorage = [];
var bookLendDataFromLocalStorage = [];

var state = "";

var stateOption = {
    "add": "add",
    "update": "update"
}


$(function () {
    loadBookData();
    registerRegularComponent();

    //Kendo Window reference
    $("#book_detail_area").kendoWindow({
        width: "1200px",
        title: "新增書籍",
        visible: false,
        modal: true,
        actions: [
            "Close"
        ]
    }).data("kendoWindow").center();

    $("#book_record_area").kendoWindow({
        width: "700px",
        title: "借閱紀錄",
        visible: false,
        modal: true,
        actions: [
            "Close"
        ]
    }).data("kendoWindow").center();


    $("#btn_add_book").click(function (e) {
        e.preventDefault();
        state = stateOption.add;

        setStatusKeepRelation();

        $("#btn-save").css("display", "");
        $("#book_detail_area").data("kendoWindow").title("新增書籍");
        $("#book_detail_area").data("kendoWindow").open();
    });


    $("#btn_query").click(function (e) {
        e.preventDefault();
        queryBook();
    });

    $("#btn_clear").click(function (e) {
        e.preventDefault();

        clear();
        queryBook();
    });

    $("#btn-save").click(function (e) {
        e.preventDefault();

        // 使用 kendo validator 檢查 (優化體驗)
        var validator = $("#book_detail_area").kendoValidator().data("kendoValidator");

        // 如果驗證通過才執行存檔
        if (validator.validate()) {
            switch (state) {
                case "add":
                    addBook();
                    break;
                case "update":
                    // --- 你的工作範圍：從隱藏欄位取得 ID 並更新 ---
                    var bookId = $("#book_id_d").val();
                    updateBook(bookId);
                    break;
                default:
                    break;
            }
        }
    });

    $("#book_grid").kendoGrid({
        dataSource: {
            data: bookDataFromLocalStorage,
            schema: {
                model: {
                    id: "BookId",
                    fields: {
                        BookId: { type: "int" },
                        BookClassName: { type: "string" },
                        BookName: { type: "string" },
                        BookBoughtDate: { type: "string" },
                        BookStatusName: { type: "string" },
                        BookKeeperCname: { type: "string" },
                        BookClassId: { type: "string" },
                        BookStatusId: { type: "string" },
                        BookKeeperId: { type: "string" }
                    }
                }
            },
            pageSize: 20,
        },
        height: 550,
        sortable: true,
        pageable: {
            input: true,
            numeric: false
        },
        columns: [
            { field: "BookId", title: "書籍編號", width: "10%" },
            { field: "BookClassName", title: "圖書類別", width: "15%" },
            {
                field: "BookName", title: "書名", width: "30%",
                template: "<a style='cursor:pointer; color:blue' onclick='showBookForDetail(event,#:BookId #)'>#: BookName #</a>"
            },
            { field: "BookBoughtDate", title: "購書日期", width: "15%" },
            { field: "BookStatusName", title: "借閱狀態", width: "15%" },
            { field: "BookKeeperCname", title: "借閱人", width: "15%" },
            { command: { text: "借閱紀錄", click: showBookLendRecord }, title: " ", width: "120px" },
            { command: { text: "修改", click: showBookForUpdate }, title: " ", width: "100px" },
            { command: { text: "刪除", click: deleteBook }, title: " ", width: "100px" }
        ]

    });

    $("#book_record_grid").kendoGrid({
        dataSource: {
            data: [],
            schema: {
                model: {
                    fields: {
                        LendDate: { type: "string" },
                        BookKeeperId: { type: "string" },
                        BookKeeperEname: { type: "string" },
                        BookKeeperCname: { type: "string" }
                    }
                }
            },
            pageSize: 20,
        },
        height: 250,
        sortable: true,
        pageable: {
            input: true,
            numeric: false
        },
        columns: [
            { field: "LendDate", title: "借閱日期", width: "10%" },
            { field: "BookKeeperId", title: "借閱人編號", width: "10%" },
            { field: "BookKeeperEname", title: "借閱人英文姓名", width: "15%" },
            { field: "BookKeeperCname", title: "借閱人中文姓名", width: "15%" },
        ]
    });

})

/**
 * 初始化 localStorage 資料
 */
function loadBookData() {
    bookDataFromLocalStorage = JSON.parse(localStorage.getItem("bookData"));
    if (bookDataFromLocalStorage == null) {
        bookDataFromLocalStorage = bookData;
        localStorage.setItem("bookData", JSON.stringify(bookDataFromLocalStorage));
    }

    bookLendDataFromLocalStorage = JSON.parse(localStorage.getItem("lendData"));
    if (bookLendDataFromLocalStorage == null) {
        bookLendDataFromLocalStorage = lendData;
        localStorage.setItem("lendData", JSON.stringify(bookLendDataFromLocalStorage));
    }
}

function onChange() {
    //TODO : 請完成遺漏的邏輯
    var selectedValue = $("#book_class_d").data("kendoDropDownList").value();
    if (selectedValue === "") {
        $("#book_image_d").attr("src", "image/optional.jpg");
    } else {
        // 這裡保持你原本的邏輯，或者可以留空給隊友做
        $("#book_image_d").attr("src", "image/" + selectedValue + ".jpg");
    }
}


/**
 * 新增書籍
 */
function addBook() {
    //TODO：請完成新增書籍的相關功能 (保持原本未完成狀態)
    var grid = $("#book_grid").data("kendoGrid");
    var book = {
        "BookId": 0,
        "BookName": $("#book_name_d").val(),
        "BookClassId": $("#book_class_d").data("kendoDropDownList").value(),
        "BookClassName": "",
        "BookBoughtDate": kendo.toString($("#book_bought_date_d").data("kendoDatePicker").value(), "yyyy-MM-dd"),
        "BookStatusId": "A",
        // "BookStatusName": bookStatusData.find(m=>m.StatusId==defauleBookStatusId).StatusText,
        "BookKeeperId": "",
        "BookKeeperCname": "",
        "BookKeeperEname": "",
        "BookAuthor": "",
        "BookPublisher": "",
        "BookNote": ""
    }

    //關閉 Window
    $("#book_detail_area").data("kendoWindow").close();
}

/**
 * 更新書籍 (你的工作)
 * @param {} bookId 
 */
function updateBook(bookId) {
    // 取得這本書的物件參照
    var book = bookDataFromLocalStorage.find(m => m.BookId == bookId);

    // 1. 更新基本文字欄位
    book.BookName = $("#book_name_d").val();
    book.BookAuthor = $("#book_author_d").val();
    book.BookPublisher = $("#book_publisher_d").val();
    book.BookNote = $("#book_note_d").val();

    // 2. 更新類別
    var bookClassId = $("#book_class_d").data("kendoDropDownList").value();
    book.BookClassId = bookClassId;
    book.BookClassName = classData.find(c => c.value == bookClassId).text;

    // 3. 更新購買日期
    book.BookBoughtDate = kendo.toString($("#book_bought_date_d").data("kendoDatePicker").value(), "yyyy-MM-dd");

    // 4. 更新狀態
    var bookStatusId = $("#book_status_d").data("kendoDropDownList").value();
    book.BookStatusId = bookStatusId;
    book.BookStatusName = bookStatusData.find(m => m.StatusId == bookStatusId).StatusText;

    // 5. 更新借閱人
    var bookKeeperId = $("#book_keeper_d").data("kendoDropDownList").value();
    book.BookKeeperId = bookKeeperId;

    if (bookKeeperId) {
        var keeper = memberData.find(m => m.UserId == bookKeeperId);
        book.BookKeeperCname = keeper.UserCname;
        book.BookKeeperEname = keeper.UserEname;
    } else {
        book.BookKeeperCname = "";
        book.BookKeeperEname = "";
    }

    // 6. 更新 Grid 與 LocalStorage
    var grid = $("#book_grid").data("kendoGrid");
    grid.dataSource.pushUpdate(book);
    localStorage.setItem("bookData", JSON.stringify(bookDataFromLocalStorage));

    // 7. 若狀態為已借出，呼叫新增紀錄功能
    if (bookStatusId == "B" || bookStatusId == "C") {
        addBookLendRecord();
    }

    $("#book_detail_area").data("kendoWindow").close();
    clear();
}

/**
 * 新增借閱紀錄 (你的工作)
 */
function addBookLendRecord() {
    var bookId = $("#book_id_d").val();
    var bookKeeperId = $("#book_keeper_d").data("kendoDropDownList").value();
    var keeper = memberData.find(m => m.UserId == bookKeeperId);

    var lendRecord = {
        "BookId": parseInt(bookId),
        "BookKeeperId": bookKeeperId,
        "BookKeeperCname": keeper ? keeper.UserCname : "",
        "BookKeeperEname": keeper ? keeper.UserEname : "",
        "LendDate": kendo.toString(new Date(), "yyyy-MM-dd")
    };

    bookLendDataFromLocalStorage.push(lendRecord);
    localStorage.setItem("lendData", JSON.stringify(bookLendDataFromLocalStorage));
}

/**
 * 查詢 (保持原本簡單邏輯)
 */
function queryBook() {

    var grid = getBooGrid();
    var bookClassId = $("#book_class_q").data("kendoDropDownList").value() ?? "";

    var filtersCondition = [];
    if (bookClassId != "") {
        filtersCondition.push({ field: "BookClassId", operator: "eq", value: bookClassId });
    }

    grid.dataSource.filter({
        logic: "and",
        filters: filtersCondition
    });
}

function deleteBook(e) {

    var grid = $("#book_grid").data("kendoGrid");
    var row = grid.dataItem(e.target.closest("tr"));

    // 這裡保留你原本代碼的樣子
    grid.dataSource.remove(row);
    alert("刪除成功");

}


/**
 * 顯示圖書編輯畫面 (你的工作)
 * @param {} e 
 */
function showBookForUpdate(e) {
    e.preventDefault();

    state = stateOption.update;
    $("#book_detail_area").data("kendoWindow").title("修改書籍");
    $("#btn-save").css("display", "");

    var grid = getBooGrid();
    var dataItem = grid.dataItem(e.target.closest("tr"));
    var bookId = dataItem.BookId;

    // 呼叫綁定資料函式
    bindBook(bookId);

    // 呼叫狀態連動檢查
    setStatusKeepRelation();
    $("#book_detail_area").data("kendoWindow").open();
}

/**
 * 顯示圖書明細畫面
 * @param {} e 
 * @param {*} bookId 
 */
function showBookForDetail(e, bookId) {
    e.preventDefault();
    //TODO : 請補齊未完成的功能 (保持未完成)
    $("#book_detail_area").data("kendoWindow").title("書籍明細");
}

/**
 * 繫結圖書資料 (你的工作 - 這是 showBookForUpdate 的一部分)
 * @param {*} bookId 
 */
function bindBook(bookId) {
    var book = bookDataFromLocalStorage.find(m => m.BookId == bookId);
    $("#book_id_d").val(bookId);

    // 綁定所有欄位以便修改
    $("#book_name_d").val(book.BookName);
    $("#book_author_d").val(book.BookAuthor);
    $("#book_publisher_d").val(book.BookPublisher);
    $("#book_note_d").val(book.BookNote);

    // Kendo 元件綁定
    var dropDownClass = $("#book_class_d").data("kendoDropDownList");
    dropDownClass.value(book.BookClassId);
    dropDownClass.trigger("change"); // 觸發換圖

    $("#book_bought_date_d").data("kendoDatePicker").value(book.BookBoughtDate);
    $("#book_status_d").data("kendoDropDownList").value(book.BookStatusId);
    $("#book_keeper_d").data("kendoDropDownList").value(book.BookKeeperId);
}

function showBookLendRecord(e) {
    //TODO : 請補齊未完成的功能 (保持未完成)
    var grid = getBooGrid();
    var dataItem = grid.dataItem(e.target.closest("tr"))
    var bookLendRecordData = [];

    $("#book_record_grid").data("kendoGrid").dataSource.data(bookLendRecordData);
    $("#book_record_area").data("kendoWindow").title(dataItem.BookName).open();
}

/**
 * 清畫面
 * @param {*} area 
 */
function clear(area) {
    //TODO : 請補齊未完成的功能
    $("#book_name_q").val("");
}

/**
 * 設定借閱狀態與借閱人關聯 (你的工作)
 */
function setStatusKeepRelation() {
    var statusDropDownList = $("#book_status_d").data("kendoDropDownList");
    var keeperDropDownList = $("#book_keeper_d").data("kendoDropDownList");

    // 預設先顯示所有欄位
    $("#book_status_d_col").css("display", "block");
    $("#book_keeper_d_col").css("display", "block");

    switch (state) {
        case "add": // 新增狀態
            $("#book_status_d_col").css("display", "none");
            $("#book_keeper_d_col").css("display", "none");
            $("#book_status_d").prop('required', false);
            $("#book_keeper_d").prop('required', false);
            break;

        case "update": // 修改狀態
            $("#book_status_d").prop('required', true);

            var bookStatusId = statusDropDownList.value();

            // 如果是 A (可借出) 或 U (不可借出)，則借閱人不可選
            if (bookStatusId == "A" || bookStatusId == "U") {
                $("#book_keeper_d").prop('required', false);
                keeperDropDownList.value(""); // 清空
                keeperDropDownList.enable(false); // Disable
            } else {
                // B (已借出) 或 C (已借出未領)，借閱人必填且 Enable
                $("#book_keeper_d").prop('required', true);
                keeperDropDownList.enable(true);
            }
            break;
        default:
            break;
    }
}

/**
 * 生成畫面所需的 Kendo 控制項
 */
function registerRegularComponent() {
    $("#book_class_q").kendoDropDownList({
        dataTextField: "text",
        dataValueField: "value",
        dataSource: classData,
        optionLabel: "請選擇",
        index: 0
    });

    $("#book_class_d").kendoDropDownList({
        dataTextField: "text",
        dataValueField: "value",
        dataSource: classData,
        optionLabel: "請選擇",
        index: 0,
        change: onChange
    });

    $("#book_keeper_q").kendoDropDownList({
        dataTextField: "UserCname",
        dataValueField: "UserId",
        dataSource: memberData,
        optionLabel: "請選擇",
        index: 0
    });

    $("#book_keeper_d").kendoDropDownList({
        dataTextField: "UserCname",
        dataValueField: "UserId",
        dataSource: memberData,
        optionLabel: "請選擇",
        index: 0
    });

    $("#book_status_q").kendoDropDownList({
        dataTextField: "StatusText",
        dataValueField: "StatusId",
        dataSource: bookStatusData,
        optionLabel: "請選擇",
        index: 0
    });

    $("#book_status_d").kendoDropDownList({
        dataTextField: "StatusText",
        dataValueField: "StatusId",
        dataSource: bookStatusData,
        optionLabel: "請選擇",
        change: setStatusKeepRelation, // 綁定你負責的連動邏輯
        index: 0
    });


    $("#book_bought_date_d").kendoDatePicker({
        value: new Date(),
        format: "yyyy-MM-dd"
    });
}

/**
 * 取得畫面上的 BookGrid
 * @returns 
 */
function getBooGrid() {
    return $("#book_grid").data("kendoGrid");
}