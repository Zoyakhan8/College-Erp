const chartData = JSON.parse(
    document.getElementById("chartData").textContent
);

const options = {
    chart: {
        type: "bar",
        height: 330,
        stacked: true,
        toolbar: {
            show: false
        },
        animations: {
            enabled: true,
            easing: "easeinout",
            speed: 800
        }
    },

    series: [
        {
            name: "Active",
            data: chartData.map(item => item.active)
        },
        {
            name: "Pending",
            data: chartData.map(item => item.pending)
        },
        {
            name: "Deactive",
            data: chartData.map(item => item.deactive)
        }
    ],

    xaxis: {
        categories: chartData.map(item => item.course),
        labels: {
            style: {
                fontSize: "13px",
            }
        }
    },

    plotOptions: {
        bar: {
            horizontal: true,
            borderRadius: 8,
            borderRadiusApplication: "end",
            barHeight: "55%"
        }
    },

    dataLabels: {
        enabled: true
    },

    stroke: {
        width: 2,
        colors: ["#fff"]
    },

    legend: {
        position: "top",
        horizontalAlign: "right"
    },

    title: {
        text: "Course Degree Status",
        align: "left",
        style: {
            fontSize: "16px",
            fontWeight: 600,
            color:"#404040"
        }
    },

    tooltip: {
        shared: true,
        intersect: false
    },

    grid: {
        borderColor: "#f1f1f1"
    },

    colors: [
        "#47662a", // Active
        "#f2b635", // Pending
        "#C55427"  // Deactive
    ]
};

new ApexCharts(
    document.querySelector("#courseChart"),
    options
).render();