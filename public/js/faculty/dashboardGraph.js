const dashboardData = JSON.parse(
    document.getElementById("dashboard-data").textContent
);
const {
    presentPercentage,
    absentPercentage,
    total,
    present,
    absent
} = dashboardData.attendance;
const options = {
    series: [presentPercentage, absentPercentage],

    chart: {
        type: "radialBar",
        height: 364
    },

    labels: ["Present", "Absent"],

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
                        return val + "%";
                    }
                },

                total: {
                    show: true,
                    label: "Total",

                    formatter: function () {
                        return total;
                    }
                }
            }
        }
    },

    stroke: {
        lineCap: "round"
    }
};

new ApexCharts(
    document.querySelector("#attendanceChart"),
    options
).render();