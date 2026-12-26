const examOptions = {

    series: [{
        name: "Passing %",
        data: [72, 75, 81, 68, 77, 84, 79, 88, 91, 86, 82]
    }],

    chart: {
        type: "bar",
        height: 350
    },

    colors: [
        "#5c2064",
        "#e04c11",
        "#ffd166",
        "#5c2064",
        "#e04c11",
        "#ffd166",
        "#5c2064",
        "#e04c11",
        "#ffd166",
        "#5c2064",
        "#e04c11"
    ],

    plotOptions: {
        bar: {
            distributed: true,
            borderRadius: 6
        }
    },

    xaxis: {
        categories: [
            "June",
            "July",
            "August",
            "September",
            "October",
            "November",
            "December",
            "January",
            "February",
            "March",
            "April"
        ]
    },

    yaxis: {
        min: 0,
        max: 100
    }

};

const examChart = new ApexCharts(
    document.querySelector("#passingChart"),
    examOptions
);

examChart.render();