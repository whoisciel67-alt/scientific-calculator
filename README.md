```**KL-01 - Scientific Graphing Calculator**```

KL-01 is a scientific calculator built using HTML, CSS, and JavaScript. I created this project to explore how a physical scientific calculator could be recreated as a web application while addping graphing and other useful mathematical tools.

The goal was to make a calculator that is functional, easy to navigate, and useful for students working with different types of mathematical problems.

**Features**

*Scientific Calculator*
- Basic arithmetic operations (addition, subtraction, multiplication, and division)
- Scientific functions such as sine, cosine, and tangent
- Square roots and powers
- Factorials and other mathematical operations
- Degree (DEG) and Radian (RAD) modes
- Natural mathematical expression input

*Graphing Calculator*
- Plot mathematical functions using expressions containing x
- Display two functions on the same graph
- Zoom in, zoom out, and reset the graph
- Move around the graph
- View graph coordinates
- Find the y-value for given x-value
- Find intersections between two plotted functions

**Additional Tools**
- Calculation hustory
- Calculator memory functions
- Table of values for mathematical functions
- Ketboard input support
- Error handling for invalid expressions

*Some features may still be under development or require furthur testing.*

**Technologies Used**

HTML:   Structure and layout
CSS:    Styling and responsive design
JavaScript:     Calculator logic and interactions
HTML Canvas:    Graph rendering
Git & Github:   Version control and project hosting

**Getting Started**

KL-01 runs in a web browser. No additional software or installation is required to use the calculator.

Live demo website: 
    https://whoisciel67-alt.github.io/scientific-calculator/

**Structure**

    scientific-calculator/
    │
    ├── index.html
    ├── style.css
    │
    ├── js/
    │   ├── script.js
    │   ├── scientific.js
    │   ├── parser.js
    │   ├── history.js
    │   ├── memory.js
    │   └── graph.js
    │
    └── tests/

    └── calculator.test.js

**Development Process**

This project was developed step by step, starting with the basic calculator interface and gradually adding more advanced functions. Some of the main challenges during development included:
- Creating a parser that can interpret mathematical expressions
- Supporting scientific functions and different angle modes
- Drawing mathematical functions on an HTML canvas
- Converting mathematical coordinates into graph positions
- Organizing the calculator and graphing tools into a usable interface
- Debugging calculation and graphing errors.

Working on KL-01 helped me understand JavaScript logic, DOM manipulation, mathematical expressions, event handling, and debugging in a much more practical way.

**Future Improvements**

Some features I would like to improve or add in the future include:
- More advaned graph analysis tools
- Improved mathematical expression display
- Better graph customization
- More calculation history options
- Additional scientific functions

**Author**

Developed by Ciel (KL)

Github: @whoisciel67-alt

**Project Repository**

    https://github.com/whoisciel67-alt/scientific-calculator