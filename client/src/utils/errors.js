//Turns an axios error into a message we can show the user
export function getErrorMessage(err){
if(err.response?.data?.message) return err.response.data.message;
if(err.request) return "Cannot reach the server. Is the backend running?";
return "Something went wrong . Please try again.";
}
