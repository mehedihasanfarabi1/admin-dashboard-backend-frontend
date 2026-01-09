// src/utils/Select2Initializer.js
import { useEffect } from "react";
import $ from "jquery";
import "select2/dist/css/select2.min.css";
import "select2/dist/js/select2.min.js";

const useSelect2 = () => {
  useEffect(() => {
    const initialize = () => {
      $(".select2search").select2({
        placeholder: "Select option",
        width: "100%",
      });
    };

    initialize();

    // cleanup before re-init
    return () => {
      $(".select2search").select2("destroy");
    };
  }, []);
};

export default useSelect2;
