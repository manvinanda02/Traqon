import axios from "axios";

export const submitApplication = async (formData) => {
  try {
    const res = await axios.post("http://localhost:5000/api/apply", formData);
    return res.data;
  } catch (err) {
    throw err;
  }
};
