
import { getThumbnailFromId } from "../utils.js";

export async function renderList(content) {
    content.innerHTML = `
        <div class="list-page">
            <div id="list"></div>

            <div class="rules-panel">
            <h3>Completion Requirements</h3>
            <p>All completions and verifications must include audible clicks throughout the entire successful completion attempt. Clicks must be clearly audible and reasonably consistent in volume.</p>
            <p>At least one death must occur before the successful completion attempt. This rule does not apply if the player completes the level on their first attempt and the recording clearly shows that they entered the level for the first time.</p>
            <p>All completions and verifications must be uploaded as YouTube videos.</p>
            <p>If your mod menu provides a cheat indicator, it is mandatory to enable it. If no cheat indicator is available, you must clearly disclose the mod menu used and any hacks enabled in either the video or its description.</p>
            <p>Noclip Accuracy and Physics Bypass are strictly prohibited.</p>
            <p>The use of click sound mods or modifications that alter the audible clicking sounds is strictly prohibited. All click audio must accurately represent the player's actual inputs.</p>
            <p>When verifying a level, the verifier MUST show the entire process of uploading the level, from beginning to completion, without any cuts in the footage.</p>

            <h3>Level Rules</h3>
            <p>Every submitted level must contain at least one recognisable theme: Brainrot artwork, themes or sounds; femboy-related content; memes; or dad jokes.</p>
            <p>Levels must be at least 30 seconds long. Levels shorter than 31 seconds will not be accepted.</p>
            <p>Directly copying levels from outside the GBRL is prohibited. Remakes of existing levels are permitted provided they are sufficiently original and do not directly replicate the original. Copying another creator's level is only permitted with their explicit permission, and proper credit must be given.</p>
            <p>Layout-only submissions will not be accepted. Levels must include decorations, structures, and sufficient effort in their overall presentation. Decoration does not need to be extraordinary, but the level should look reasonably finished and presentable.</p>
            <p>Secret paths, hidden shortcuts, and altered routes are not permitted. Players must complete the level through its intended route, and all unintended shortcuts must be patched.</p>
            <p>Any Low Detail Mode (LDM) version must receive moderator approval before being used for a submission. Contact the staff to confirm that your version is acceptable.</p>
            <p>Levels must not be entirely spam-based. The BRL does not enforce a fixed clicks-per-second (CPS) limit. However, click speed and spam sections will be reviewed during level evaluation. If the CPS requirements or gameplay are considered excessively demanding or unreasonable, the level may be rejected at the moderators' discretion. This is intended to prevent the BRL from becoming an entirely spam-focused challenge list while still allowing creative and challenging gameplay.</p>
            <p>Images created using the Geometrize mod must not exceed 500 objects. Excessively large images can cause server issues and break level IDs, potentially resulting in level removal.</p>
            <p>Triple clicks, quadruple clicks, and any higher click combinations are strictly prohibited. Double clicks are permitted.</p>
            <p>NSFW content is strictly prohibited. Suggestive jokes are allowed, but must remain within reasonable limits.</p>
            </div>
        </div>
        `;

    const list = content.querySelector("#list");

    try {
        const listResponse = await fetch("./_list/_list.json");

        if (!listResponse.ok) {
            throw new Error("Failed to load _list.json");
        }

        const levelNames = await listResponse.json();

        const responses = await Promise.all(
            levelNames.map(id => fetch(`./_list/${id}.json`))
        );

        if (responses.some(response => !response.ok)) {
            throw new Error("Failed to load one or more levels");
        }

        const data = await Promise.all(
            responses.map(response => response.json())
        );

        data.forEach((item, index) => {
            const fileName = levelNames[index];
            const card = document.createElement("div");

            card.className = "card";

            card.onclick = () => {
                location.hash = `#/level/${encodeURIComponent(fileName)}`;
            };

            card.innerHTML = `
                <a href="${item.verification}" target="_blank" rel="noopener noreferrer">
                    <img src="${getThumbnailFromId(item.verification)}">
                </a>

                <div class="card-text">
                    <h1>#${index + 1} - ${item.name}</h1>
                    <h2>${item.publisher}</h2>
                </div>
            `;

            const link = card.querySelector("a");

            link.addEventListener("click", event => {
                event.stopPropagation();
            });

            list.appendChild(card);
        });

    } catch (error) {
        console.error(error);
        list.innerHTML = `<p>Failed to load the list.</p>`;
    }
}