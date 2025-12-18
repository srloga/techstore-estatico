<?php
require_once '../config.php';

header('Content-Type: application/json');

$products = getProducts();

// Filtro para produtos em destaque
if (isset($_GET['featured']) && $_GET['featured'] == 'true') {
    $products = array_filter($products, function($product) {
        return isset($product['isFeatured']) && $product['isFeatured'];
    });
}

// Produto específico
if (isset($_GET['id'])) {
    $product = getProductById($_GET['id']);
    echo json_encode(['product' => $product]);
    exit;
}

// Adicionar URLs de imagens reais (Unsplash)
$productsWithImages = array_map(function($product) {
    $product['image'] = "https://images.unsplash.com/photo-" . [
        '1505740420928-5e560c06d30e', // Headphones
        '1523275335684-37898b6baf30', // Smartwatch
        '1516035069371-29a1b244cc32', // Camera
        '1496181133206-80ce9b88a853', // Laptop
        '1620641788421-7a1c342a42fd', // VR
        '1579829365928-5d2f6e4c2f17'  // Drone
    ][$product['id'] - 1] . "?w=600&auto=format&fit=crop&q=80";
    
    // Adicionar mais produtos
    $product['isFeatured'] = in_array($product['id'], [1, 2, 3]);
    $product['description'] = $product['description'] ?? 'Produto de alta qualidade';
    
    return $product;
}, $products);

echo json_encode(['products' => array_values($productsWithImages)]);
?>