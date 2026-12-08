<?php
// GIVEN: always answers 500, to test the error message of your page.
header("Content-Type: application/json");
http_response_code(500);
echo json_encode(["error" => "Something went wrong on the server"]);
