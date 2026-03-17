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


	println("Server is running on port 8000")
	http.ListenAndServe(":8000", nil)
}	
