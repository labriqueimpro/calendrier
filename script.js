const messages = {

1:"Un dîner aux chandelles ❤️",
2:"Un énorme câlin sans limite 🤗",
3:"Une soirée cinéma 🎬",
4:"Un massage rien que pour toi 💆‍♀️",
5:"Des pâtisseries de ton choix 🍰",
6:"Tes chocolats préférés 🍫",
7:"Un bouquet surprise 💐",
8:"Petit-déjeuner au lit 🥐",
9:"Soirée cocooning sous un plaid ✨",
10:"Une soirée où je m'occupe de tout ❤️",
11:"Un bain relaxant 🛁",
12:"Le restaurant de ton choix 🍽️",
13:"Une dégustation à deux 🍷",
14:"Une promenade romantique 🌹",
15:"Un week-end ensemble ❤️",
16:"Une gourmandise au choix 🍰",
17:"Apéro coucher de soleil 🌅",
18:"Plateau sushi 🍣",
19:"Séance photo 📸",
20:"Brunch en amoureux 🥞",
21:"Repas préféré 🍔",
22:"Lettre d'amour écrite à la main 💌",
23:"Création de notre Bingo 2027 ✨",
24:"Regarder les étoiles ensemble 🌌"
};

const calendar =
document.getElementById("calendar");

const today =
new Date().getDate();

updateProgress();

for(let i=1;i<=24;i++){

    const box =
    document.createElement("div");

    box.className="day";

    const opened =
    localStorage
    .getItem("gift-"+i);

    if(opened){

        box.classList.add("opened");

        box.innerHTML="🎄";
    }
    else{

        box.innerHTML=i;
    }

    box.style.opacity="0";

    setTimeout(()=>{

        box.style.transition=".6s";

        box.style.opacity="1";

    },i*80);

    box.addEventListener("click",()=>{

        openGift(i,box);
    });

    calendar.appendChild(box);
}

function openGift(day,card){

    localStorage
    .setItem("gift-"+day,true);

    card.classList.add("opened");

    card.innerHTML="🎄";

    document
    .getElementById("modalTitle")
    .innerHTML="Jour "+day;

    document
    .getElementById("modalMessage")
    .innerHTML=messages[day];

    document
    .getElementById("modal")
    .style.display="flex";

    updateProgress();

    explode(card);

    if(day===24){

        launchFireworks();
    }
}

function closeModal(){

    document
    .getElementById("modal")
    .style.display="none";
}

function updateProgress(){

    let count=0;

    for(let i=1;i<=24;i++){

        if(localStorage
        .getItem("gift-"+i)){

            count++;
        }
    }

    document
    .getElementById("openedCount")
    .innerHTML=count;

    document
    .getElementById("progressFill")
    .style.width=
    (count/24*100)+"%";
}

function explode(element){

    const rect =
    element.getBoundingClientRect();

    const x =
    rect.left +
    rect.width/2;

    const y =
    rect.top +
    rect.height/2;

    for(let i=0;i<30;i++){

        const spark =
        document.createElement("div");

        spark.className="spark";

        spark.style.left=x+"px";
        spark.style.top=y+"px";

        const angle =
        Math.random()*Math.PI*2;

        const distance =
        50+Math.random()*100;

        spark.style.setProperty(
        "--x",
        Math.cos(angle)*distance+"px"
        );

        spark.style.setProperty(
        "--y",
        Math.sin(angle)*distance+"px"
        );

        document.body
        .appendChild(spark);

        setTimeout(()=>{

            spark.remove();

        },1500);
    }
}

function createSnow(){

    const snow =
    document.createElement("div");

    snow.className =
    "snowflake";

    snow.innerHTML =
    ["❄","✧","•"]
    [Math.floor(Math.random()*3)];

    snow.style.left =
    Math.random()*100+"vw";

    snow.style.fontSize =
    10+Math.random()*20+"px";

    snow.style.animationDuration =
    5+Math.random()*10+"s";

    document.body
    .appendChild(snow);

    setTimeout(()=>{

        snow.remove();

    },15000);
}

setInterval(createSnow,200);

function launchFireworks(){

    for(let i=0;i<20;i++){

        setTimeout(()=>{

            const x =
            Math.random()*
            window.innerWidth;

            const y =
            Math.random()*
            window.innerHeight;

            for(let j=0;j<50;j++){

                const spark =
                document.createElement("div");

                spark.className="spark";

                spark.style.left=x+"px";
                spark.style.top=y+"px";

                const angle=
                Math.random()*Math.PI*2;

                const distance=
                80+Math.random()*120;

                spark.style
                .setProperty(
                 "--x",
                 Math.cos(angle)
                 *distance+"px"
                );

                spark.style
                .setProperty(
                 "--y",
                 Math.sin(angle)
                 *distance+"px"
                );

                document.body
                .appendChild(spark);

                setTimeout(()=>{
                    spark.remove();
                },1500);
            }

        },i*250);
    }
}
