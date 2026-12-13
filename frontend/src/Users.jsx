import { useState, useEffect } from "react"
import Form from "react-bootstrap/Form"
import Button from "react-bootstrap/Button"

export default function Users() {
    const [users, setUsers] = useState([])
    const [selectedId, setSelectId] = useState("")
    const [name, setName] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [role, setRole] = useState("0")

    // Felhasználók lekérése
    async function getUsers() {
        try {
            const response = await fetch("http://localhost:3001/api/users")
            const data = await response.json()

            if (response.ok) {
                setUsers(data)
            } else {
                console.error("Lekérési hiba:", data)
            }
        } catch (error) {
            console.error("GET hiba:", error)
        }
    }

    useEffect(() => {
        getUsers()
    }, [])

    // Felhasználó kiválasztása
    function selectUser(id) {
        setSelectId(id)
        const user = users.find(u => String(u.id) === id)
        if (user) {
            setName(user.name)
            setEmail(user.email)
            setPassword("") 
            setRole(user.role !== undefined ? String(user.role) : "0")
        } else {
            setName("")
            setEmail("")
            setPassword("")
            setRole("0")
        }
    }

    // Feltöltés vagy módosítás
    async function saveUser(e) {
        e.preventDefault()

        const url = selectedId ? `http://localhost:3001/api/users/${selectedId}` :
            "http://localhost:3001/api/insertUsers" 
        try {
            const response = await fetch(url, {
                method: selectedId ? "PUT" : "POST",
                headers: { 
                    "Content-Type": "application/json", 
                    Authorization: `Bearer ${localStorage.getItem("token")}` 
                },
                body: JSON.stringify({ name, email, password, role })
            })
            const data = await response.json()
            alert(data.message)

            if (response.status === 401) {
                localStorage.removeItem("token")
                localStorage.removeItem("user")
                window.location.href = "/login"
                return
            }
            if (response.ok) {
                selectUser("")
                await getUsers()
            }
        } catch (error) {
            alert("Szerverhiba!")
        }
    }

    // Felhasználó törlése
    async function deleteUsers() {
        if (!window.confirm("Biztosan törlöd a felhasználót?")) return
        try {
            const response = await fetch(`http://localhost:3001/api/users/${selectedId}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
            })
            const data = await response.json()
            alert(data.message)

            if (response.status === 401) {
                localStorage.removeItem("token")
                localStorage.removeItem("user")
                window.location.href = "/login"
                return
            }
            if (response.ok) {
                selectUser("")
                getUsers()
            }
        } catch (error) {
            alert("Szerverhiba!")
        }
    }

    return (
        <div className="container mt-4">
            <h1>Felhasználók</h1>
            <div className="row">
                <div className="col-md-4 mb-4">
                    <h2>Felhasználó kiválasztása</h2>
                    <Form.Select value={selectedId} onChange={e => selectUser(e.target.value)}>
                        <option value="">Új Felhasználó</option>
                        {users.map(user => (
                            <option key={user.id} value={user.id}>{user.name}</option>
                        ))}
                    </Form.Select>
                </div>
                <div className="col-md-8">
                    <h2>{selectedId ? "Felhasználó módosítása" : "Új felhasználó hozzáadása"}</h2>
                    <Form onSubmit={saveUser}>
                        <Form.Group className="mb-3">
                            <Form.Label>Felhasználó neve</Form.Label>
                            <Form.Control 
                                value={name}
                                onChange={e => setName(e.target.value)} 
                                placeholder="Felhasználó neve" 
                                required 
                            />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Email</Form.Label>
                            <Form.Control 
                                type="email" 
                                value={email}
                                onChange={e => setEmail(e.target.value)} 
                                placeholder="Email cím" 
                                required 
                            />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Jelszó</Form.Label>
                            <Form.Control 
                                type="password" 
                                value={password}
                                onChange={e => setPassword(e.target.value)} 
                                placeholder="Jelszó" 
                                required={!selectedId} 
                            />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Jogosultság (Role)</Form.Label>
                            <Form.Select value={role} onChange={e => setRole(e.target.value)}>
                                <option value="0">User (0)</option>
                                <option value="1">Admin (1)</option>    
                            </Form.Select>
                        </Form.Group>

                        <Button type="submit" variant="primary">
                            {selectedId ? "Módosítás" : "Feltöltés"}
                        </Button>
                        {selectedId && (
                            <Button type="button" variant="danger" className="ms-2" onClick={deleteUsers}>
                                Törlés
                            </Button>
                        )}
                    </Form>
                </div>
            </div>
        </div>
    )
}