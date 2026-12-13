
import { useState, useEffect } from "react";
import Card from "react-bootstrap/Card";

export default function Home() {
    const [recipes, setRecipes] = useState([]);


    async function getRecipes() {
        try {
            const response = await fetch(
                "http://localhost:3001/api/recipes"
            );

            console.log("GET státusz:", response.status);

            const data = await response.json();

            if (response.ok) {
                setRecipes(data);
            } else {
                console.error("Lekérési hiba:", data);
            }

        } catch (error) {
            console.error("GET hiba:", error);
        }
    }

    useEffect(() => {
        getRecipes();
    }, []);

    return (
        <div className="container py-5">
            <h1 className="text-center mb-2">
                Receptek
            </h1>

            <p className="text-center text-muted mb-5">
                Válogass a receptjeink közül!
            </p>

            <div className="row g-4">
                {recipes.map(recipe => (
                    <div
                        className="col-12 col-md-6 col-lg-4"
                        key={recipe.id}
                    >
                        <Card className="h-100 shadow-sm border-0">
                            {recipe.image && (
                                <Card.Img
                                    variant="top"
                                    src={recipe.image}
                                    style={{ height: "200px", objectFit: "cover" }}
                                />
                            )}

                            <Card.Body className="d-flex flex-column p-4">

                                <Card.Title className="fw-bold mb-3">
                                    {recipe.title}
                                </Card.Title>

                                <Card.Text className="text-muted">
                                    {recipe.description}
                                </Card.Text>

                                <Card.Text className="small">
                                    <b>Hozzávalók:</b> {recipe.ingredients}
                                </Card.Text>

                                <div className="mt-auto pt-3">
                                    <hr />
                                    <div className="d-flex justify-content-between">
                                        <span className="badge bg-secondary">
                                            {recipe.category}
                                        </span>
                                        <span className="text-primary">
                                            {recipe.prep_time} perc
                                        </span>
                                    </div>
                                </div>

                            </Card.Body>
                        </Card>
                    </div>
                ))}
            </div>
        </div>
    );
}
