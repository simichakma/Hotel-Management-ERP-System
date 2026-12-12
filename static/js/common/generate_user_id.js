// =========================================================
// GENERATE USER ID  (Transaction With select -> SUP000000001)
// =========================================================
window.generateUserID = function () {

    let tran_with_id = $('#transaction_with').val();

    if (!tran_with_id) {
        return;
    }

    $.ajax({
        url: '/generate-user-id/',
        method: 'GET',
        data: {
            tran_with_id: tran_with_id
        },
        dataType: 'json',

        success: function(response) {

            console.log("SUCCESS:", response);

            if (response.next_user_id) {
                $("#user_id").val(response.next_user_id);
                $("#user_id_prefix_show").text(response.prefix);
                $("#tran_user").focus();
            }
        },

        error: function(xhr, status, error) {

            console.log("AJAX STATUS:", status);
            console.log("HTTP STATUS:", xhr.status);
            console.log("ERROR:", error);
            console.log("RESPONSE:", xhr.responseText);

            alert(
                "HTTP Status: " + xhr.status +
                "\nStatus: " + status +
                "\nError: " + error
            );
        }
    });
}


$(document).on('change', '#transaction_with', function(e) {
    e.preventDefault();

    generateUserID();
});


// =========================================================
// SAVE USER  ->  user__infos
// =========================================================
$(document).on('submit', '#addForm', function(e) {
    e.preventDefault();

    let transactionmainheads = $('#transactionmainheads').val();
    let transaction_with_method = $('#transaction_with_method').val();
    let transaction_with = $('#transaction_with').val();
    let tran_user = $('#tran_user').val();

    if (!transaction_with) {
        alert("Please select Transaction With");
        return;
    }

    if (!tran_user) {
        alert("Please enter User Name");
        return;
    }

    $.ajax({
        url: '/save-transaction-with-user/',
        method: 'POST',
        headers: { "X-CSRFToken": $('input[name="csrfmiddlewaretoken"]').val() },
        data: {
            transactionmainheads: transactionmainheads,
            transaction_with_method: transaction_with_method,
            transaction_with: transaction_with,
            tran_user: tran_user
        },
        dataType: 'json',

        success: function(response) {

            console.log("SUCCESS:", response);

            alert(response.message);

            if (response.status == "success") {
                $('#tran_user').val('');
                generateUserID();   // show next id
            }
        },

        error: function(xhr, status, error) {

            console.log("AJAX STATUS:", status);
            console.log("HTTP STATUS:", xhr.status);
            console.log("ERROR:", error);
            console.log("RESPONSE:", xhr.responseText);

            alert(
                "HTTP Status: " + xhr.status +
                "\nStatus: " + status +
                "\nError: " + error
            );
        }
    });
});