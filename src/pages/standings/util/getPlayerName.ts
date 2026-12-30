import {TFunction} from "i18next";
import {PlayerProgress} from "model/StageStandings";


/** Two players with the same name need something else to be told apart. */
export const getPlayerName = (player: PlayerProgress, players: PlayerProgress[], t: TFunction): string => {
    if (player.mine) {
        return `${player.user} (${t("you")})`;
    }
    const isUnique = players.every(other => other === player || other.mine || other.user !== player.user);
    return isUnique ? player.user : `${player.user} (${players.indexOf(player) + 1})`;
};
