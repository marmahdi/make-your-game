package main

import (
	"game/backend"
	"net/http"
)

func main() {
	http.Handle("/frontend/", http.StripPrefix("/frontend/", http.FileServer(http.Dir("frontend"))))
	http.HandleFunc("/", backend.GameHandler)
	http.HandleFunc("/api", backend.StartGameHandler)
	http.HandleFunc("/api/players", backend.PlayersHandler)


	println("Server is running on http://localhost:8080")
	http.ListenAndServe(":8080", nil)
}	
