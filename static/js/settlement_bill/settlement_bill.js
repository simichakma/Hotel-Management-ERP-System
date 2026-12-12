// =========================================================
// SETTLEMENT BILL
// =========================================================

let mode = "list";
let billList = [];


// =========================================================
// LOAD BILL LIST
// =========================================================
function loadBills() {
    $.ajax({
        url: "/setelment-bill/bills/",
        type: "GET",
        data: {
            guest_id: $("#guest_id").val(),
            status: $("#status").val(),
            start_date: $("#start_date").val(),
            end_date: $("#end_date").val(),
            search: $("#supplierSearch").val(),
            limit: $("#perPage").val()
        },
        success: function (response) {
            billList = response.data;

            let html = "";

            for (let i = 0; i < billList.length; i++) {
                let row = billList[i];

                html += "<tr>";
                html += "<td>" + (i + 1) + "</td>";
                html += "<td>" + row.tran_id + "</td>";
                html += "<td>" + (row.invoice_ref || "") + "</td>";
                html += "<td>" + row.tran_date + "</td>";
                html += "<td>" + (row.tran_with_name || "") + "</td>";
                html += "<td>" + row.guest + "</td>";
                html += "<td>" + (row.sr_name || "") + "</td>";
                html += "<td>" + (row.tran_by || "") + "</td>";
                html += "<td class='text-end'>" + row.bill_amount + "</td>";
                html += "<td class='text-end'>" + row.discount + "</td>";
                html += "<td class='text-end'>" + row.net_amount + "</td>";
                html += "<td class='text-end'>" + row.advance + "</td>";
                html += "<td class='text-end'>" + row.due_col + "</td>";
                html += "<td class='text-end'>" + row.due_disc + "</td>";
                html += "<td class='text-end' id='due_" + row.id + "'>" + row.due + "</td>";
                html += "<td class='text-center'>";
                html += "<button type='button' class='btn btn-sm btn-info text-white previewBtn' data-id='" + row.id + "'>Preview</button>";
                html += "</td>";
                html += "</tr>";
            }

            if (billList.length == 0) {
                html = "<tr><td colspan='16' class='text-center'>No bill found</td></tr>";
            }

            $("#paymentListTableBody").html(html);
            $("#total_due").val(response.total_due);

            mode = "list";
        }
    });
}


// =========================================================
// PREVIEW
// =========================================================
function loadPreview(id) {
    $.ajax({
        url: "/setelment-bill/preview/",
        type: "GET",
        data: { id: id },
        success: function (response) {
            let main = response.main;

            $("#previewInvoiceNoBarcode").html(response.invoice_barcode);
            $("#previewGuestIdBarcode").html(response.guest_barcode);

            $("#previewInvoiceNoText").text(main.invoice_ref);
            $("#previewTranDate").text(main.tran_date);
            $("#previewGuestName").text(main.guest_name);
            $("#previewGuestPhone").text(main.guest_phone);
            $("#previewGuestId").text(main.guest_display);
            $("#previewSrName").text(main.sr_name);
            $("#previewGuestAddress").text(main.guest_address);
            $("#previewBottomGuestName").text(main.guest_name);

            $("#previewInvoiceAmount").text(main.bill_amount);
            $("#previewDiscount").text(main.discount);
            $("#previewNetAmount").text(main.net_amount);
            $("#previewAdvance").text(main.advance);
            $("#previewDueCollection").text(main.due_col);
            $("#previewDueDiscount").text(main.due_disc);
            $("#previewBalance").text(main.due);

            if (main.due > 0) {
                $("#previewPaymentStatusBox").text("DUE");
            } else {
                $("#previewPaymentStatusBox").text("PAID");
            }

            let html = "";

            for (let i = 0; i < response.details.length; i++) {
                let row = response.details[i];

                html += "<tr>";
                html += "<td>" + (i + 1) + "</td>";
                html += "<td>" + row.product_id + "</td>";
                html += "<td>" + row.product_name + "</td>";
                html += "<td>" + row.quantity + "</td>";
                html += "<td>" + row.mrp + "</td>";
                html += "<td>" + row.total + "</td>";
                html += "</tr>";
            }

            $("#previewTransactionRows").html(html);

            $("#transactionPreviewModal").modal("show");
        }
    });
}


// =========================================================
// PROCEED
// =========================================================
function proceedPayment() {
    let guestId = $("#guest_id").val();
    let payment = Number($("#fifo_payment").val());
    let totalDue = Number($("#total_due").val());

    if (guestId == "") {
        alert("Please select a guest");
        return;
    }

    if (payment <= 0) {
        alert("Please enter payment amount");
        return;
    }

    if (payment > totalDue) {
        alert("Payment cannot be greater than Total Due");
        return;
    }

    // first bill gets paid first
    let remaining = payment;

    for (let i = 0; i < billList.length; i++) {
        let row = billList[i];
        let pay = 0;

        if (remaining > 0 && row.due > 0) {
            if (remaining >= row.due) {
                pay = row.due;
            } else {
                pay = remaining;
            }
            remaining = remaining - pay;
        }

        if (pay > 0) {
            $("#due_" + row.id).html(row.due + "<div class='small text-success fw-bold'>Pay: " + pay + "</div>");
        } else {
            $("#due_" + row.id).html(row.due);
        }
    }

    // new transaction id
    $.ajax({
        url: "/setelment-bill/new-id/",
        type: "GET",
        success: function (response) {
            $("#generated_tran_id").val(response.tran_id);
            mode = "save";
        }
    });
}


// =========================================================
// SAVE
// =========================================================
function saveSettlement() {
    if (mode != "save") {
        alert("Please press Proceed first");
        return;
    }

    let data = {
        guest_id: $("#guest_id").val(),
        guest_name: $("#guest_name").val(),
        amount: $("#fifo_payment").val(),
        tran_method: $("#transaction_method").val()
    };

    $.ajax({
        url: "/setelment-bill/save/",
        type: "POST",
        contentType: "application/json",
        headers: { "X-CSRFToken": getCsrfToken() },
        data: JSON.stringify(data),
        success: function (response) {
            if (response.success) {
                alert("Saved: " + response.tran_id);

                $("#generated_tran_id").val(response.tran_id);
                $("#fifo_payment").val("");

                loadBills();
            } else {
                alert(response.message);
            }
        }
    });
}


// =========================================================
// CSRF TOKEN
// =========================================================
function getCsrfToken() {
    let cookies = document.cookie.split(";");

    for (let i = 0; i < cookies.length; i++) {
        let cookie = cookies[i].trim();

        if (cookie.indexOf("csrftoken=") == 0) {
            return cookie.substring(10);
        }
    }

    return "";
}


// =========================================================
// TODAY DATE
// =========================================================
function setTodayDate() {
    let today = new Date();

    let year = today.getFullYear();
    let month = today.getMonth() + 1;
    let day = today.getDate();

    if (month < 10) month = "0" + month;
    if (day < 10) day = "0" + day;

    let date = year + "-" + month + "-" + day;

    $("#start_date").val(date);
    $("#end_date").val(date);
}


// =========================================================
// PAGE LOAD
// =========================================================
$(document).ready(function () {
    setTodayDate();
    loadBills();
});


// =========================================================
// EVENTS
// =========================================================

// guest selected -> show all bills of this guest
$(document).on("change", "#guest_id", function () {
    $("#start_date").val("");
    $("#end_date").val("");
    $("#fifo_payment").val("");
    $("#generated_tran_id").val("");

    loadBills();
});

// filter button
$(document).on("submit", "#hotelFilterForm", function (e) {
    e.preventDefault();
    loadBills();
});

// status / per page
$(document).on("change", "#status, #perPage", function () {
    loadBills();
});

// payment changed -> press Proceed again
$(document).on("input", "#fifo_payment", function () {
    mode = "list";
    $("#generated_tran_id").val("");
});

// proceed button
$(document).on("click", "#fifo_pay_btn", function () {
    proceedPayment();
});

// save button
$(document).on("click", "#saveAllBtn", function () {
    saveSettlement();
});

// preview button
$(document).on("click", ".previewBtn", function () {
    let id = $(this).data("id");
    loadPreview(id);
});

// print preview
$(document).on("click", "#openPrintableInvoiceBtn", function () {
    window.print();
});

// print list
$(document).on("click", "#printReportBtn", function () {
    window.print();
});