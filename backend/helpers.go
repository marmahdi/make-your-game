package backend

import (
	"sort"
)

// Update ranks for all players
func UpdateRanks() {
	sort.Slice(players, func(i, j int) bool {
		return players[i].Score > players[j].Score
	})
	for i := range players {
		players[i].Rank = i + 1
	}
}

// Get percentile for a given player
func Percentile(player Player) int {
	total := len(players)
	if total == 0 {
		return 0
	}
	count := 0
	for _, p := range players {
		if p.Score <= player.Score {
			count++
		}
	}

	percentile := int(float64(count) / float64(total) * 100)

	// fmt.Printf(
	// 	"Percentile debug → player=%s score=%d lower=%d total=%d result=%d%%\n",
	// 	player.Name,
	// 	player.Score,
	// 	count,
	// 	total,
	// 	percentile,
	// )

	return percentile

	// return int(float64(count) / float64(total) * 100)
}
