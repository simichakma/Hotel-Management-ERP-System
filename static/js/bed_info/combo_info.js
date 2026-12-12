// ============================================================
// LOAD BED INFO COMBO
// ============================================================

console.log("Loading bed info combo...");

function loadBedInfoCombo(category_id = "") {
  $.ajax({
    url: "/bed_info/get/",
    method: "GET",
    dataType: "json",

    data: {
      category_id: category_id,
    },

    success: function (response) {
      console.log("Bed Info API Response:", response);

      let beds = response.bed_info || [];

      let html = '<option value="">Select Bed Info</option>';

      $.each(beds, function (index, bed) {
        console.log("Bed:", bed);

        let occupancy = String(bed.occupancy || "")
          .trim()
          .toLowerCase();

        let status = String(bed.status == null ? "" : bed.status)
          .trim()
          .toUpperCase();

        // ONLY VACANT + ACTIVE BED
        if (occupancy === "vacant" && (status === "1" || status === "A")) {
          html += `
                        <option value="${bed.id}">
                            Bed ${bed.bed_no} (${bed.category_name || ""})
                        </option>
                    `;
        }
      });

      $("#bed_info_id").html(html);

      console.log("Bed Info Options:", $("#bed_info_id option").length);
    },

    error: function (xhr) {
      console.error("Error loading bed info:", xhr.status, xhr.responseText);

      $("#bed_info_id").html(
        '<option value="">Failed to load Bed Info</option>',
      );
    },
  });
}

// ============================================================
// ON PAGE LOAD
// ============================================================

$(document).ready(function () {
  $("#bed_info_id").html('<option value="">Select Bed Info</option>');

  $(document)
    .off("change.bedInfo", "#bed_category_id")
    .on("change.bedInfo", "#bed_category_id", function () {
      let category_id = $(this).val();

      console.log("Selected Bed Category:", category_id);

      if (category_id) {
        loadBedInfoCombo(category_id);
      } else {
        $("#bed_info_id").html('<option value="">Select Bed Info</option>');
      }
    });
});
