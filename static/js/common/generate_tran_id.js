
window.generateTranID = function () {    
    alert("Loading....");
  
    let tran_main_head_id = $('#transactionmainheads').val();

    if (!tran_main_head_id) {
        alert("Transaction Main head not selected. Transaction ID can not be created.");
        return;
    }
    
    alert("GET TRAN MAIN HEAD ID: " + tran_main_head_id);

    // $.ajax({
    //     url: '/common/generate-tran-id/',
    //     method: 'GET',
    //     data: {'tran_main_head_id': tran_main_head_id},
    //     dataType: 'json',
    //     success: function(response) {
    //         if (response.next_tran_id && response.next_tran_id.length > 0) {
    //             $("#generated_tran_id").val(response.next_tran_id);
    //         }
    //     },
    //     error: function(xhr) {
    //         console.log(xhr.responseText);
    //         alert('Could not generate transaction ID');
    //     }
    // });

    $.ajax({
        url: '/common/generate-tran-id/',
        method: 'GET',
        data: {
            tran_main_head_id: tran_main_head_id,
            tran_group_id: $('#tran_group').val()  

        },
        dataType: 'json',

        success: function(response) {

            console.log("SUCCESS:", response);

            if (response.next_tran_id) {
                $("#generated_tran_id").val(response.next_tran_id);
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

$(document).on('change', '#tran_group', function(e) {
    e.preventDefault();

    generateTranID();
});


// $(document).on('click', '#fifo_pay_btn', function(e) {
//     e.preventDefault();

//     alert("Proceed button clicked....");
//     generateTranID();
// });

