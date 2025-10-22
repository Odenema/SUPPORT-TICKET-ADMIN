import Axios from "axios";
import { useState } from "react";
const UploadPhoto1 = () => {
  const [url, setUrl] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const uploadImage = () => {
    if (!selectedFile) {
      console.log("No file selected!");
      return;
    }
    setUploading(true); // Set uploading state to true
    const formData = new FormData();
    formData.append("file", selectedFile);
    formData.append("upload_preset", "falogkie");
    Axios.post(
      "https://api.cloudinary.com/v1_1/dmouqe0rj/image/upload",
      formData
    )
      .then((response) => {
        setUrl(response.data.url);
        console.log(response.data.url);
      })
      .catch((error) => console.error(error))
      .finally(() => {
        setUploading(false); // Set uploading state to false when upload is done
        setSelectedFile(null); // Clear selected file
      });
  };
  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0]);
  };
  return (
    <div>
      <h1>Upload Photos2</h1>
      <form action="">
        <div className="form-group">
          <input
            type="file"
            className="form-control"
            onChange={handleFileChange}
          />
        </div>
        <div className="form-group">
          {selectedFile && !uploading && (
            <button type="button" onClick={uploadImage}>
              Upload Image
            </button>
          )}
          {uploading && <span>Uploading...</span>}
        </div>
      </form>
      {url && <img src={url} alt="" style={{ width: "50%" }} />}
    </div>
  );
};
export default UploadPhoto1;
