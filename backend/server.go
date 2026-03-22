package backend

import (
	"encoding/json"
	"fmt"
	"net/http"
	"strconv"
	"text/template"
)

type Player struct {
	ID         int    `json:"id"`
	Name       string `json:"name"`
	Rank       int    `json:"Rank"`
	Score      int    `json:"Score"`
	Time       string `json:"time"`
	Percentile int    `json:"percentile"`
}

var players []Player

func GameHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		ErrorHandler(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	tmpl, err := template.ParseFiles("./frontend/game.html")
	if err != nil {
		ErrorHandler(w, "Internal error", http.StatusInternalServerError)
		return
	}

	Exerr := tmpl.Execute(w, nil)
	if Exerr != nil {
		ErrorHandler(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

}

func StartGameHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		ErrorHandler(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	r.ParseForm()
	name := r.FormValue("playerName")

	score := r.FormValue("score")
	rank := r.FormValue("rank")
	time := r.FormValue("time")

	if name == "" {
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusBadRequest)
		json.NewEncoder(w).Encode(map[string]string{
			"error": "player name is required",
		})
		return
	}

	rankInt := 0
	scoreInt := 0
	fmt.Sscanf(rank, "%d", &rankInt)
	fmt.Sscanf(score, "%d", &scoreInt)

	player := Player{
		ID:    len(players) + 1,
		Name:  name,
		Rank:  rankInt,
		Score: scoreInt,
		Time:  time,
	}

	players = append(players, player)

	UpdateRanks()

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(player)

}

func PlayersHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		ErrorHandler(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	perPage := 5
	pageParam := r.URL.Query().Get("page")

	var result []Player
	totalPages := 1
	page := 0

	if pageParam != "" {
		fmt.Sscanf(pageParam, "%d", &page)
		if page < 1 {
			page = 1
		}
	}

	if page > 0 {
		start := (page - 1) * perPage
		end := start + perPage
		if start > len(players) {
			start = len(players)
		}
		if end > len(players) {
			end = len(players)
		}
		result = players[start:end]
		totalPages = (len(players) + perPage - 1) / perPage
	} else {
		page, _ = strconv.Atoi("-")
		result = players
	}

	for i := range result {
		result[i].Percentile = Percentile(result[i])
	}

	playerIDParam := r.URL.Query().Get("playerId")
	fmt.Println("Received playerId:", playerIDParam)
	var currentPlayer *Player

	if playerIDParam != "" {
		pid, err := strconv.Atoi(playerIDParam)
		if err == nil {
			for i := range players {
				if players[i].ID == pid {
					players[i].Percentile = Percentile(players[i])
					currentPlayer = &players[i] // ✅ FIX: reference real slice item
					break
				}
			}
		}
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"page":          page,
		"totalPages":    totalPages,
		"players":       result,
		"currentPlayer": currentPlayer,
	})

}

type data struct {
	Code    int
	Message string
}

func ErrorHandler(w http.ResponseWriter, message string, code int) {

	w.WriteHeader(code)

	Errortempl, err := template.ParseFiles("frontend/error.html")
	if err != nil {
		http.Error(w, "Cannot parse the error page", http.StatusInternalServerError)
	}

	output := data{
		Code:    code,
		Message: message,
	}

	Errortempl.Execute(w, output)

}
