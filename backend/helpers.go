package backend

import (
	"sort"
)

func UpdateRanks() {
	sort.Slice(players, func(i, j int) bool {
		return players[i].Score > players[j].Score
	})
	for i := range players {
		players[i].Rank = i + 1
	}
}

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

	return percentile

}
