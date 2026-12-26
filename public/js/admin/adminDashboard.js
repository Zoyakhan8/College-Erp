
const dashboardData = JSON.parse(
    document.getElementById("dashboard-data").textContent
);

const male = dashboardData.gender.male;

const female = dashboardData.gender.female;
const totalStudent = male + female
const options = {

    series: [male, female],
    chart: {
        type: "radialBar",
        height: 364,
    },

    labels: ["Male", "Female"],
    legend: {
        show: true,
        position: "bottom"
    },
    colors: [
        "#5c2064",
        "#e04c11"
    ],
    plotOptions: {

        radialBar: {
            track: {
                background: ["#5c206437",
                    "#e04c1141"]
            },
            hollow: {
                size: "45%"
            },
            dataLabels: {

                name: {
                    fontSize: "8px"
                },

                value: {

                    fontSize: "32px",
                    fontWeight: 700,
                    offsetY: 20,

                    formatter: function (val) {
                        return val;
                    }
                },

                total: {

                    show: true,

                    label: "Students",

                    formatter: function () {
                        return totalStudent;
                    }
                }
            }
        }
    },
    stroke: {
        lineCap: "round"
    },
};

const chart = new ApexCharts(
    document.querySelector("#studentChart"),
    options
);
chart.render()