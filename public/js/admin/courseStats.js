const dashboardData = JSON.parse(
    document.getElementById("student-data").textContent
);
const courses=dashboardData.courses;
const courseNames = courses.map(c => c._id);
const studentCounts = courses.map(c => c.count);

const courseopt = {
    series: studentCounts,
    chart: {
        type: "radialBar",
        height: 364,
    },

    labels: courseNames,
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
                size: "60%"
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

                    label: "Total",

                    formatter: function () {
                        return studentCounts.reduce(
                            (a, b) => a + b,
                            0
                        )
                    }
                }
            }
        }
    },
    stroke: {
        lineCap: "round"
    },
};

const courseChart = new ApexCharts(
    document.querySelector("#courseStats"),
    courseopt
);

courseChart.render();