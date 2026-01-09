import Swal from "sweetalert2";

export const confirmDialog = async (
  title = "Are you sure?",
  text = "You won't be able to revert this!",
  confirmText = "Yes",
  cancelText = "Cancel"
) => {
  const result = await Swal.fire({
    title,
    text,
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
    confirmButtonText: confirmText,
    cancelButtonText: cancelText,
  });

  return result.isConfirmed;
};

export const successDialog = (title = "Success!", text = "Operation completed.") => {
  return Swal.fire({
    title,
    text,
    icon: "success",
    confirmButtonColor: "#3085d6",
  });
};


export const errorDialog = (title = "Error!", text = "Something went wrong.") => {
  return Swal.fire({
    title,
    text,
    icon: "error",
    confirmButtonColor: "#d33",
  });
};
