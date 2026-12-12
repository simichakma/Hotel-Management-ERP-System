
$(document).ready(function () {

    // =========================
    // VARIABLES
    // =========================
    let paymentList = [];
    let currentIndex = 0;
    let offset = 0;
    let limit = 50;
    let query = "";
    let hasMore = true;
    let isLoading = false;
    let currentRequest = null;

    // =========================
    // SET TODAY DATE
    // =========================
    function setTodayDate() {

        if ($("#start_date").val() || $("#end_date").val()) {
            return;
        }

        const today = new Date();

        const localDate =
            today.getFullYear() + "-" +
            String(today.getMonth() + 1).padStart(2, "0") + "-" +
            String(today.getDate()).padStart(2, "0");

        $("#start_date").val(localDate);
        $("#end_date").val(localDate);
    }

    // =========================
    // AMOUNT IN WORDS
    // =========================
    function amountInWords(amount) {

        const ones = ["", "One", "Two", "Three", "Four", "Five", "Six",
            "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve",
            "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen",
            "Eighteen", "Nineteen"];

        const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty",
            "Sixty", "Seventy", "Eighty", "Ninety"];

        function below1000(n) {
            let s = "";
            if (n >= 100) {
                s += ones[Math.floor(n / 100)] + " Hundred ";
                n %= 100;
            }
            if (n >= 20) {
                s += tens[Math.floor(n / 10)] + " ";
                n %= 10;
            }
            if (n > 0) {
                s += ones[n] + " ";
            }
            return s;
        }

        function words(n) {
            if (n === 0) return "Zero";
            let s = "";
            const crore = Math.floor(n / 10000000); n %= 10000000;
            const lakh = Math.floor(n / 100000); n %= 100000;
            const thousand = Math.floor(n / 1000); n %= 1000;

            if (crore) s += below1000(crore) + "Crore ";
            if (lakh) s += below1000(lakh) + "Lakh ";
            if (thousand) s += below1000(thousand) + "Thousand ";
            if (n) s += below1000(n);

            return s.trim();
        }

        amount = Math.round((Number(amount) || 0) * 100) / 100;

        const taka = Math.floor(amount);
        const paisa = Math.round((amount - taka) * 100);

        let result = words(taka) + " Taka";

        if (paisa) {
            result += " and " + words(paisa) + " Paisa";
        }

        return result + " Only";
    }

    // =========================
    // LOAD DATA
    // =========================
      function loadPaymentList(q = "", newOffset = 0, append = false) {

        if (isLoading) return;

        if (currentRequest) {
            currentRequest.abort();
        }
        
        isLoading = true;

        const start_date = $("#start_date").val();
        const end_date = $("#end_date").val();
        const guestUser = window.selectedGuestUserId || "";

        currentRequest = $.ajax({
            url: window.APP_URLS.PAYMENT_LIST_URL,
            method: "GET",
            data: {
                q: q,
                offset: newOffset,
                limit: limit,
                start_date: guestUser ? "" : start_date,
                end_date: guestUser ? "" : end_date,
                status: $("#status").val(),
                guest_id: $("#guest_filter").val(),
                sr_id: $("#sr_filter").val(),
                tran_by: $("#tran_by_filter").val(),
                tran_user: guestUser
            },
            success: function (res) {

                const fetched = res.results || [];

                if (append) {
                    paymentList = paymentList.concat(fetched);
                } else {
                    paymentList = fetched;
                    currentIndex = 0;
                }

                offset = newOffset;

                renderTable();

                hasMore = fetched.length === limit;
                isLoading = false;
            },

            error: function (xhr, status) {

                if (status !== "abort") {
                    console.log("Payment List Error:", xhr.responseText);
                }

                isLoading = false;
            }
        });

    }

    window.loadHotelPaymentList = function () {
        isLoading = false;
        loadPaymentList("", 0, false);
    };

    // =========================
    // RENDER
    // =========================
    function renderTable() {

        let html = "";

        paymentList.forEach((p, i) => {

            let dbId = p.id || p.transaction_id || "";

            html += `
                <tr data-index="${i}"
                    class="${i === currentIndex ? 'table-active' : ''}">

                    <td>${i + 1}</td>
                    <td>${p.tran_id || ""}</td>
                    <td>${p.invoice_ref || ""}</td>
                    <td>${p.tran_date || ""}</td>
                    <td>${p.supplier_name || ""}</td>
                    <td>${p.guest_name || ""}</td>
                    <td>${p.sr_name || ""}</td>
                    <td>${p.tran_by_name || p.tran_by || ""}</td>
                    <td style="text-align:right;">${p.bill_amount || 0}</td>
                    <td style="text-align:right;">${p.discount || 0}</td>
                    <td style="text-align:right;">${p.net_amount || 0}</td>
                    <td style="text-align:right;">${p.payment || 0}</td>
                    <td style="text-align:right;">${p.due_col || 0}</td>
                    <td style="text-align:right;">${p.due_disc || 0}</td>
                    <td style="text-align:right;">${p.due || 0}</td>
                    <td class="text-center">

                        <a href="/hotel/payment/edit/${dbId}/"
                           class="btn btn-warning btn-sm">
                            Payment
                        </a>

                        <button type="button"
                                class="btn btn-info btn-sm hotel-preview-btn"
                                data-transaction-id="${dbId}">
                            Preview
                        </button>

                    </td>

                </tr>
            `;
        });

        if (paymentList.length === 0) {

            html = `
                <tr>
                    <td colspan="16" class="text-center">
                        No Payment Found
                    </td>
                </tr>
            `;
        }

        $("#paymentListTableBody").html(html);
    }

    // =========================
    // INIT
    // =========================
    // setTodayDate();

    limit = parseInt($("#perPage").val(), 10) || 50;

    loadPaymentList("", 0, false);

    // =========================
    // DATE CHANGE AUTO FILTER
    // =========================
    $("#start_date, #end_date").on("change", function () {

        query = $("#supplierSearch").val().trim();

        offset = 0;
        currentIndex = 0;
        hasMore = true;

        loadPaymentList(query, 0, false);
    });

    // =========================
    // SEARCH INPUT
    // =========================
    let typingTimer;

    $("#supplierSearch").on("input", function () {

        clearTimeout(typingTimer);

        typingTimer = setTimeout(() => {

            query = $(this).val().trim();

            offset = 0;
            currentIndex = 0;
            hasMore = true;

            loadPaymentList(query, 0, false);

        }, 300);
    });

    // =========================
    // FILTER CHANGE
    // =========================
    $("#status, #guest_filter, #sr_filter, #tran_by_filter")
        .on("change", function () {

            query = $("#supplierSearch").val().trim();

            offset = 0;
            currentIndex = 0;
            hasMore = true;

            loadPaymentList(query, 0, false);
        });

    // =========================
    // FILTER BUTTON
    // =========================
    $("#hotelFilterForm").on("submit", function (e) {

        e.preventDefault();

        query = $("#supplierSearch").val().trim();

        offset = 0;
        currentIndex = 0;
        hasMore = true;

        loadPaymentList(query, 0, false);
    });

    // =========================
    // PER PAGE
    // =========================
    $("#perPage").on("change", function () {

        limit = parseInt($(this).val(), 10) || 50;

        offset = 0;
        currentIndex = 0;
        hasMore = true;

        loadPaymentList(query, 0, false);
    });

    // =========================
    // SCROLL PAGINATION
    // =========================
    $("#paymentListTableBody")
        .closest(".table-responsive")
        .on("scroll", function () {

            if (
                $(this).scrollTop() + $(this).innerHeight()
                >= this.scrollHeight - 10
            ) {

                if (hasMore && !isLoading) {

                    offset += limit;

                    loadPaymentList(query, offset, true);
                }
            }
        });

    // =========================
    // PREVIEW BUTTON
    // =========================
    $(document).on("click", ".hotel-preview-btn", function () {

        let transactionId = $(this).attr("data-transaction-id");

        if (!transactionId) {
            alert("Transaction ID not found");
            return;
        }

        $.ajax({

            url: window.APP_URLS.PAYMENT_PREVIEW_URL
                + transactionId + "/",

            method: "GET",

            success: function (res) {

                if (!res.success) {
                    alert(res.error || "Preview failed");
                    return;
                }

                let t = res.transaction || {};
                let details = res.details || [];

                // =========================
                // INVOICE INFORMATION
                // =========================
                $("#previewInvoiceNoText").text(t.invoice_ref || t.tran_id || "-");
                $("#previewInvoiceNoBarcode").html(res.invoice_barcode_svg || (t.invoice_ref || t.tran_id || "-"));   // NEW: barcode
                $("#previewTranDate").text(t.tran_date || "-");
                $("#previewGuestName").text(t.guest_name || "-");
                $("#previewGuestPhone").text(t.guest_phone || "-");
                $("#previewGuestId").text(t.guest_display || t.guest_id || "-");   // NEW: GUEST000000034 - simi
                $("#previewGuestIdBarcode").html(res.guest_barcode_svg || (t.guest_id || "-"));   // NEW: barcode
                $("#previewSrName").text(t.sr_name || "-");
                $("#previewGuestAddress").text(t.guest_address || "-");
                $("#previewBottomGuestName").text( t.guest_name || "-");

                // =========================
                // PAYMENT SUMMARY
                // =========================
                $("#previewInvoiceAmount").text(Number(t.bill_amount || 0).toFixed(2));
                $("#previewDiscount").text(Number(t.discount || 0).toFixed(2));
                $("#previewNetAmount").text(Number(t.net_amount || 0).toFixed(2));
                $("#previewAdvance").text(Number(t.payment || 0).toFixed(2));
                $("#previewDueCollection").text(Number(t.due_col || 0).toFixed(2));
                $("#previewDueDiscount").text(Number(t.due_disc || 0).toFixed(2));
                $("#previewBalance").text(Number(t.due || 0).toFixed(2));
                $("#previewAmountInWords").text(amountInWords(t.net_amount));

                // =========================
                // PAYMENT STATUS
                // =========================
                let paymentStatus = "Due";

                if (Number(t.due || 0) <= 0) {
                    paymentStatus = "Paid";
                } else if (Number(t.payment || 0) > 0) {
                    paymentStatus = "Due";
                }

                $("#previewPaymentStatusBox").text(paymentStatus);

                // =========================
                // PRODUCT DETAILS
                // =========================
                let html = "";

                details.forEach((item, i) => {

                    html += `
                        <tr>
                            <td>${i + 1}</td>
                            <td>${item.product_id || ""}</td>
                            <td>${item.product_name || ""}</td>
                            <td>${item.quantity || 0}</td>
                            <td>${item.mrp || 0}</td>
                            <td>${item.total || 0}</td>
                        </tr>
                    `;
                });

                if (details.length === 0) {

                    html = `
                        <tr>
                            <td colspan="6" class="text-center">
                                No transaction details found
                            </td>
                        </tr>
                    `;
                }

                $("#previewTransactionRows").html(html);

                // =========================
                // OPEN MODAL
                // =========================
                let modalElement = document.getElementById(
                    "transactionPreviewModal"
                );

                if (!modalElement) {
                    alert("Preview Modal not found in HTML");
                    return;
                }

                let modal = bootstrap.Modal.getOrCreateInstance(
                    modalElement
                );

                modal.show();
            },

            error: function (xhr) {

                console.log(
                    "Hotel Preview Error:",
                    xhr.responseText
                );

                alert("Hotel Preview failed");
            }
        });
    });
    

    // =========================
    // PRINT REPORT
    // =========================
    $("#printReportBtn").on("click", function () {

        let start_date = $("#start_date").val();
        let end_date = $("#end_date").val();
        let q = $("#supplierSearch").val().trim();

        let url =
            `/payment/report/pdf/?q=${encodeURIComponent(q)}` +
            `&start_date=${start_date}` +
            `&end_date=${end_date}`;

        window.open(url, "_blank");
    });

});



let mode = "save";   // 👈 GLOBAL

$(document).on('click', '#saveAllBtn', function(e){
    e.preventDefault();

    let transactionmainheads_id = $('#transactionmainheads').val();
    let tran_method = $('#tran_method').val();
    let tran_with_id = $('#tran_with_id').val();
    let tran_with = $('#tran_with').val();    

    // alert(transactionmainheads_id);
    // alert(tran_method);
    // alert(tran_with_id);
    // alert(tran_with);

    if (!transactionmainheads_id) {
        alert("Please select transaction head.");
        return;
    }
    if (!tran_with) {
        alert("Please enter transaction with name.");
        return;
    }
    // alert(mode);
    // return;
    if(mode === 'save') {
        $.ajax({
            url: '/save-transaction-with/',
            method: 'POST',
            headers: { "X-CSRFToken": csrftoken },
            data: {
                'transactionmainheads_id': transactionmainheads_id,
                'tran_method': tran_method,
                // 'tran_with_id': tran_with_id,
                'tran_with': tran_with,
            },
            success: function(response){
                alert("Saved successfull");
                loadTransactionWith();
                $('#tran_with_id').val('');
                $('#tran_with').val('');
            }
        });
    } else if(mode === 'update') {
        $.ajax({
            url: '/update-transaction-with/',
            method: 'POST',
            headers: { "X-CSRFToken": csrftoken },
            data: {
                'transactionmainheads_id': transactionmainheads_id,
                'tran_method': tran_method,
                'tran_with_id': tran_with_id,
                'tran_with': tran_with,
            },
            success: function(response){
                alert("Updated successfull");
                loadTransactionWith();
                $('#tran_with_id').val('');
                $('#tran_with').val('');
                mode = "save";
                $('#saveBtn').text('Save Account Group');
            }
        });
    }

});