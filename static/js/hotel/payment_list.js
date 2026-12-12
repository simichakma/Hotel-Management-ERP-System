
function loadTransactionMain() {

    let guestId = $('#guest_id').val();

    console.log("Guest ID:", guestId);    

    if (!guestId) {
        $('#paymentListTableBody').empty();
        return;
    }

    $.ajax({
        url: '/hotel/payment/load-transaction-main/',
        method: 'GET',
        data: {
            guestId: guestId
        },
        dataType: 'json',

        success: function(response) {

            let transaction_list_main = response.transaction_list_main || [];
            let tbody = '';

            // let remainingDue = Math.round(Number($('#fifo_payment').val()) || 0);

            $.each(transaction_list_main, function(index, p) {
                
                // let rowDueCol = Math.round(Number(p.due_col) || 0);
                // alert(rowDueCol);

                // FIFO advance allocation
                // let due_col_rate = Math.min(rowDueCol, remainingDue);                
       
                // Deduct allocated advance
                // remainingDue -= due_col_rate;

                tbody += `
                    <tr class="tranlistmain-row"
                        data-tran-user="${p.tran_user || ''}"
                        data-tran-id="${p.tran_id || ''}">

                        <td>${index + 1}</td>
                        <td>${p.tran_id || ''}</td>
                        <td>${p.invoice_ref || ''}</td>
                        <td>${p.tran_date || ''}</td>
                        <td>${p.transaction_with || ''}</td>
                        <td>${p.guest_name || ''}</td>
                        <td>${p.sr_name || ''}</td>
                        <td>${p.tran_by || ''}</td>

                        <td class="text-end">${p.bill_amount || 0}</td>
                        <td class="text-end">${p.discount || 0}</td>
                        <td class="text-end">${p.net_amount || 0}</td>
                        <td class="text-end">${p.payment || 0}</td>
                        <td class="text-end">${p.due_col || 0}</td>
                        <td class="text-end">${p.due_disc || 0}</td>
                        <td class="text-end">${p.due || 0}</td>

                        <td class="text-center">
                            <button type="button"
                                class="btn btn-sm btn-warning editBtn"
                                data-tran-user="${p.tran_user || ''}"
                                data-tran-id="${p.tran_id || ''}">
                                Edit
                            </button>

                            <button type="button"
                                class="btn btn-sm btn-danger deleteBtn"
                                data-tran-user="${p.tran_user || ''}"
                                data-tran-id="${p.tran_id || ''}">
                                Delete
                            </button>
                        </td>

                    </tr>
                `;
            });

            $('#paymentListTableBody').html(tbody);

            console.log("Records loaded:", transaction_list_main.length);
        },

        error: function(xhr) {
            console.error(xhr.responseText);
            alert('Failed to load transaction list.');
        }
    });
}


function loadTransactionMain_DueColFIFO() {

    let guestId = $('#guest_id').val();

    console.log("Guest ID:", guestId);    

    if (!guestId) {
        $('#paymentListTableBody').empty();
        return;
    }

    $.ajax({
        url: '/hotel/payment/load-transaction-main/',
        method: 'GET',
        data: {
            guestId: guestId
        },
        dataType: 'json',

        success: function(response) {

            let transaction_list_main = response.transaction_list_main || [];
            let tbody = '';

            let remainingPayment = Math.round(Number($('#fifo_payment').val()) || 0);

            $.each(transaction_list_main, function(index, p) {

                let rowDue = Math.round(Number(p.due) || 0);
                let previousCollection = Math.round(Number(p.due_col) || 0);

                // FIFO allocation against outstanding due
                let paidAmount = Math.min(rowDue, remainingPayment);

                // Remaining due after collection
                let newDue = rowDue - paidAmount;

                // Total collection against this transaction
                let newDueCol = previousCollection + paidAmount;

                // Deduct allocated payment
                remainingPayment -= paidAmount;

                tbody += `
                    <tr class="tranlistmain-row"
                        data-tran-user="${p.tran_user || ''}"
                        data-tran-id="${p.tran_id || ''}">

                        <td>${index + 1}</td>
                        <td>${p.tran_id || ''}</td>
                        <td>${p.invoice_ref || ''}</td>
                        <td>${p.tran_date || ''}</td>
                        <td>${p.transaction_with || ''}</td>
                        <td>${p.guest_name || ''}</td>
                        <td>${p.sr_name || ''}</td>
                        <td>${p.tran_by || ''}</td>

                        <td class="text-end">${p.bill_amount || 0}</td>
                        <td class="text-end">${p.discount || 0}</td>
                        <td class="text-end">${p.net_amount || 0}</td>
                        <td class="text-end">${p.payment || 0}</td>

                        <td class="text-end">${newDueCol}</td>
                        <td class="text-end">${p.due_disc || 0}</td>
                        <td class="text-end">${newDue}</td>

                        <td class="text-center">
                            <button type="button"
                                class="btn btn-sm btn-warning editBtn"
                                data-tran-user="${p.tran_user || ''}"
                                data-tran-id="${p.tran_id || ''}">
                                Edit
                            </button>
                        </td>
                    </tr>
                `;
            });

            $('#paymentListTableBody').html(tbody);

            console.log("Records loaded:", transaction_list_main.length);
        },

        error: function(xhr) {
            console.error(xhr.responseText);
            alert('Failed to load transaction list.');
        }
    });
}


$(document).on('change', '#guest_id', function() {

    let guestId = $(this).val();

    alert(guestId);

    if (guestId && guestId.trim() !== '') {
        loadTransactionMain();
    }
});


$(document).on('click', '#fifo_pay_btn', function(e) {
    e.preventDefault(); 

    if (confirm("Are you sure to Process Collection?")) {

        window.generateTranID();
        // try {
        //     window.generateTranID();
        // } catch (err) {
        //     console.error("generateTranID failed:", err);
        // }        

        // let guestId = $(this).val();
        let guestId = $('#guest_id').val();

        alert(guestId);

        if (guestId && guestId.trim() !== '') {
            loadTransactionMain_DueColFIFO();
        }
    
    }
});
