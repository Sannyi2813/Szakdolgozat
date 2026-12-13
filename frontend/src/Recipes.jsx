import { useState, useEffect } from "react"
import Form from "react-bootstrap/Form"
import Button from "react-bootstrap/Button"

export default function Recipes() {
    const [recipes, setRecipes] = useState([])
    const [selectedId, setSelectId] = useState("")
    const [title, setTitle] = useState("")
    const [description, setDescription] = useState("")
    const [ingredients, setIngredients] = useState("")
    const [instructions, setInstructions] = useState("")
    const [prepTime, setPrepTime] = useState("")
    const [category, setCategory] = useState("")
    const [image, setImage] = useState("")


    async function getRecipes() {
        try {
            const response = await fetch("http://localhost:3001/api/recipes")

            console.log("GET státusz:", response.status)

            const data = await response.json()

            console.log("GET adatok:", data)

            if (response.ok) {
                setRecipes(data)
            } else {
                console.error("Lekérési hiba:", data)
            }

        } catch (error) {
            console.error("GET hiba:", error)
        }
    }
    useEffect(() => {
        getRecipes()
    }, [])


    function selectRecipe(id) {
        setSelectId(id)
        const recipe = recipes.find(r => String(r.id) === id)
        if (recipe) {
            setTitle(recipe.title)
            setDescription(recipe.description || "")
            setIngredients(recipe.ingredients)
            setInstructions(recipe.instructions)
            setPrepTime(recipe.prep_time || "")
            setCategory(recipe.category || "")
            setImage(recipe.image || "")
        } else {
            setTitle("")
            setDescription("")
            setIngredients("")
            setInstructions("")
            setPrepTime("")
            setCategory("")
            setImage("")
        }
    }

    async function saveRecipe(e) {
        e.preventDefault()

        const url = selectedId ? `http://localhost:3001/api/recipes/${selectedId}` :
            "http://localhost:3001/api/insertRecipes"

        try {
            const response = await fetch(url, {
                method: selectedId ? "PUT" : "POST",
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${localStorage.getItem("token")}` },
                body: JSON.stringify({ title, description, ingredients, instructions, prep_time: prepTime || null, category, image })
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
                selectRecipe("")
                await getRecipes()
            }
        } catch (error) {
            alert("Szerverhiba!")
        }
    }

    async function deleteRecipe() {
        if (!window.confirm("Biztosan törlöd a receptet?")) return
        try {
            const response = await fetch(`http://localhost:3001/api/recipes/${selectedId}`, {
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
                selectRecipe("")
                getRecipes()
            }
        } catch (error) {
            alert("Szerverhiba!")
        }
    }
    return (
        <div className="container mt-4">
            <h1>Receptek</h1>
            <div className="row">
                <div className="col-md-4 mb-4">
                    <h2>Recept kiválasztása</h2>
                    <Form.Select value={selectedId} onChange={e => selectRecipe(e.target.value)}>
                        <option value="">Új recept</option>
                        {recipes.map(recipe => (<option key={recipe.id}
                            value={recipe.id}>{recipe.title}</option>))}
                    </Form.Select>
                </div>
                <div className="col-md-8">
                    <h2>{selectedId ? "Recept módosítása" : "Új recept hozzáadása"}</h2>
                    <Form onSubmit={saveRecipe}>
                        <Form.Group className="mb-3">
                            <Form.Label>Recept neve</Form.Label>
                            <Form.Control value={title}
                                onChange={e => setTitle(e.target.value)} placeholder="Recept neve" required />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Leírás</Form.Label>
                            <Form.Control as="textarea" rows={2} value={description}
                                onChange={e => setDescription(e.target.value)} placeholder="Rövid leírás" />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Hozzávalók</Form.Label>
                            <Form.Control as="textarea" rows={3} value={ingredients}
                                onChange={e => setIngredients(e.target.value)} placeholder="pl. liszt, tojás, tej" required />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Elkészítés</Form.Label>
                            <Form.Control as="textarea" rows={4} value={instructions}
                                onChange={e => setInstructions(e.target.value)} placeholder="Elkészítés menete" required />
                        </Form.Group>

                        <div className="row">
                            <Form.Group className="mb-3 col-md-6">
                                <Form.Label>Elkészítési idő (perc)</Form.Label>
                                <Form.Control type="number" min="1" step="1" value={prepTime}
                                    onChange={e => setPrepTime(e.target.value)} placeholder="pl. 30" />
                            </Form.Group>

                            <Form.Group className="mb-3 col-md-6">
                                <Form.Label>Kategória</Form.Label>
                                <Form.Select value={category} onChange={e => setCategory(e.target.value)}>
                                    <option value="">Válassz...</option>
                                    <option value="leves">Leves</option>
                                    <option value="főétel">Főétel</option>
                                    <option value="desszert">Desszert</option>
                                </Form.Select>
                            </Form.Group>
                        </div>

                        <Form.Group className="mb-3">
                            <Form.Label>Kép URL</Form.Label>
                            <Form.Control value={image}
                                onChange={e => setImage(e.target.value)} placeholder="https://..." />
                        </Form.Group>

                        <Button type="submit" variant="primary">
                            {selectedId ? "Módosítás" : "Feltöltés"}
                        </Button>
                        {selectedId && (<Button type="button" variant="danger"
                            className="ms-2" onClick={deleteRecipe}>Törlés</Button>)}
                    </Form>
                </div>
            </div>
        </div>
    )
}