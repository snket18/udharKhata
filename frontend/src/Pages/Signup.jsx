import { useState } from "react"


export default function Signup() {

    const [username, setUsername] = useState("");
    const [phoneno, setPhoneno] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");

    async function handleSubmit(e) {
        e.preventDefault(); // it stops page reload

        try {
            const res = await axios.post("http://localhost:3000/signup", {
                username, phoneno, password
            });
            localStorage.setItem("token", res.data.token);
        } catch (err) {
            setError(err.response.data.msg);
        }
    }


    return (
        <div>
            Signup page
        </div>
    )
}